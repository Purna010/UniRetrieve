import os
import cv2
import numpy as np
import base64
from flask import Flask, request, jsonify

app = Flask(__name__)

face_cascade = None
try:
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    print("SUCCESS: Loaded OpenCV Haar Cascade Face Detector for PII Redaction.")
except Exception as e:
    print(f"WARNING: Face cascade could not be loaded: {e}")

MODEL_PATH = os.path.join(os.path.dirname(__file__), "yolov5n.onnx")
LABELS_PATH = os.path.join(os.path.dirname(__file__), "coco.txt")

net = None
classes = []

if os.path.exists(MODEL_PATH) and os.path.exists(LABELS_PATH):
    try:
        net = cv2.dnn.readNetFromONNX(MODEL_PATH)
        net.setPreferableBackend(cv2.dnn.DNN_BACKEND_OPENCV)
        net.setPreferableTarget(cv2.dnn.DNN_TARGET_CPU)
        with open(LABELS_PATH, "r") as f:
            classes = [line.strip() for line in f.readlines()]
        print("SUCCESS: OpenCV DNN loaded YOLOv5n model successfully.")
    except Exception as e:
        print(f"ERROR: Error loading YOLO model: {e}")
else:
    print("WARNING: YOLOv5n ONNX model or labels not found. Run download_model.py first.")

# Comprehensive mapping of COCO classes to UniRetrieve canonical categories
COCO_MAP = {
    # Electronics
    "laptop": ("Electronics", "Laptop / Notebook", ["electronics", "laptop", "computer", "device"]),
    "cell phone": ("Electronics", "Smartphone / Mobile Phone", ["electronics", "phone", "smartphone", "mobile"]),
    "mouse": ("Electronics", "Computer Mouse", ["electronics", "mouse", "accessory"]),
    "keyboard": ("Electronics", "Keyboard", ["electronics", "keyboard", "device"]),
    "tv": ("Electronics", "Display Screen / Monitor", ["electronics", "screen", "monitor"]),
    "remote": ("Electronics", "Remote Control", ["electronics", "remote", "accessory"]),
    "microwave": ("Electronics", "Microwave Appliance", ["electronics", "appliance"]),
    "oven": ("Electronics", "Oven Appliance", ["electronics", "appliance"]),
    "toaster": ("Electronics", "Toaster Appliance", ["electronics", "appliance"]),
    "refrigerator": ("Electronics", "Refrigerator", ["electronics", "appliance"]),

    # Bags & Luggage
    "backpack": ("Bags & Luggage", "Backpack / College Bag", ["bag", "backpack", "carrier", "college"]),
    "handbag": ("Bags & Luggage", "Handbag / Purse", ["bag", "handbag", "purse", "carrier"]),
    "suitcase": ("Bags & Luggage", "Suitcase / Travel Bag", ["bag", "suitcase", "luggage", "travel"]),

    # Accessories
    "clock": ("Accessories", "Watch / Timepiece", ["watch", "clock", "timepiece", "accessory"]),
    "umbrella": ("Personal Items", "Umbrella", ["umbrella", "personal", "utility", "rainwear"]),
    "tie": ("Clothing", "Necktie / Formal Tie", ["clothing", "tie", "apparel", "formal"]),

    # Personal Items
    "bottle": ("Personal Items", "Water Bottle / Flask", ["bottle", "flask", "drinkware", "personal"]),
    "cup": ("Personal Items", "Coffee Mug / Cup", ["cup", "mug", "drinkware", "personal"]),
    "wine glass": ("Personal Items", "Glassware", ["glass", "drinkware", "personal"]),
    "bowl": ("Personal Items", "Bowl / Container", ["bowl", "container", "personal"]),
    "scissors": ("Books & Stationery", "Scissors / Stationery Tool", ["scissors", "tool", "stationery"]),
    "teddy bear": ("Personal Items", "Soft Toy / Plush Keychain", ["toy", "plush", "personal"]),
    "toothbrush": ("Personal Items", "Toothbrush / Hygiene Item", ["toothbrush", "hygiene", "personal"]),
    "hair drier": ("Personal Items", "Hair Dryer Appliance", ["hairdryer", "appliance", "personal"]),
    "vase": ("Personal Items", "Vase / Bottle", ["vase", "decor", "personal"]),

    # Books & Stationery
    "book": ("Books & Stationery", "Book / Notebook", ["book", "notebook", "stationery", "academic"]),

    # Sports Equipment
    "frisbee": ("Sports Equipment", "Frisbee", ["sports", "frisbee", "equipment"]),
    "skis": ("Sports Equipment", "Skis", ["sports", "skis", "equipment"]),
    "snowboard": ("Sports Equipment", "Snowboard", ["sports", "snowboard", "equipment"]),
    "sports ball": ("Sports Equipment", "Sports Ball", ["sports", "ball", "fitness"]),
    "kite": ("Sports Equipment", "Kite", ["sports", "kite", "equipment"]),
    "baseball bat": ("Sports Equipment", "Baseball Bat", ["sports", "bat", "equipment"]),
    "baseball glove": ("Sports Equipment", "Baseball Glove", ["sports", "glove", "equipment"]),
    "skateboard": ("Sports Equipment", "Skateboard", ["sports", "skateboard", "equipment"]),
    "surfboard": ("Sports Equipment", "Surfboard", ["sports", "surfboard", "equipment"]),
    "tennis racket": ("Sports Equipment", "Tennis / Badminton Racket", ["sports", "racket", "equipment"]),
    "bicycle": ("Sports Equipment", "Bicycle / Cycle", ["sports", "bicycle", "cycle", "transport"])
}

STANDARD_COLORS = [
    {"name": "Black", "r": 35, "g": 35, "b": 40},
    {"name": "Blue", "r": 40, "g": 90, "b": 200},
    {"name": "Navy Blue", "r": 20, "g": 35, "b": 100},
    {"name": "Brown", "r": 115, "g": 70, "b": 40},
    {"name": "Gray", "r": 125, "g": 125, "b": 130},
    {"name": "White", "r": 235, "g": 235, "b": 240},
    {"name": "Red", "r": 200, "g": 40, "b": 40},
    {"name": "Green", "r": 40, "g": 160, "b": 50},
    {"name": "Yellow", "r": 230, "g": 200, "b": 40},
    {"name": "Orange", "r": 230, "g": 120, "b": 30},
    {"name": "Purple", "r": 130, "g": 40, "b": 160},
    {"name": "Silver", "r": 185, "g": 190, "b": 195},
    {"name": "Gold", "r": 212, "g": 175, "b": 55}
]

def get_dominant_color(img):
    try:
        small_img = cv2.resize(img, (16, 16))
        small_rgb = cv2.cvtColor(small_img, cv2.COLOR_BGR2RGB)
        
        # Exclude extreme background if mostly white/black canvas
        r = np.median(small_rgb[:, :, 0])
        g = np.median(small_rgb[:, :, 1])
        b = np.median(small_rgb[:, :, 2])
        
        min_diff = float("inf")
        closest_color = "Black"
        for c in STANDARD_COLORS:
            diff = np.sqrt((r - c["r"])**2 + (g - c["g"])**2 + (b - c["b"])**2)
            if diff < min_diff:
                min_diff = diff
                closest_color = c["name"]
        return closest_color
    except Exception as e:
        return "Black"

def run_yolo_detection(image):
    if net is None:
        return []
    try:
        blob = cv2.dnn.blobFromImage(image, 1/255.0, (640, 640), swapRB=True, crop=False)
        net.setInput(blob)
        outputs = net.forward()

        rows = outputs[0]
        boxes = []
        confidences = []
        class_ids = []

        for r in rows:
            conf = r[4]
            if conf >= 0.12:
                classes_scores = r[5:]
                cid = np.argmax(classes_scores)
                score = classes_scores[cid]
                if score >= 0.12:
                    total_conf = float(conf * score)
                    if total_conf >= 0.12:
                        cx, cy, w, h = float(r[0]), float(r[1]), float(r[2]), float(r[3])
                        boxes.append([cx, cy, w, h])
                        confidences.append(total_conf)
                        class_ids.append(int(cid))

        indices = cv2.dnn.NMSBoxes(boxes, confidences, 0.15, 0.45)
        detected = []
        if len(indices) > 0:
            flat_indices = indices.flatten() if hasattr(indices, 'flatten') else [i[0] if isinstance(i, (list, np.ndarray)) else i for i in indices]
            for idx in flat_indices:
                label = classes[class_ids[idx]]
                conf = confidences[idx]
                detected.append({"label": label, "confidence": conf})
        
        detected.sort(key=lambda x: x["confidence"], reverse=True)
        return detected
    except Exception as e:
        print(f"YOLO error: {e}")
        return []

def classify_perceptual_features(image, dominant_color):
    """
    Analyzes geometric shape, aspect ratio, edge structures, and textures
    to classify items that aren't in standard COCO 80 classes (e.g. ID Cards, Wallets, Keys, Glasses).
    """
    h, w = image.shape[:2]
    aspect_ratio = max(w, h) / max(min(w, h), 1)
    
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 40, 140)
    edge_density = float(np.mean(edges > 0))

    # Horizontal vs vertical edge ratio
    sobel_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sobel_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    mag_x = np.mean(np.abs(sobel_x))
    mag_y = np.mean(np.abs(sobel_y))
    h_v_ratio = mag_y / (mag_x + 1e-5)

    # Contours
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    num_contours = len(contours)

    # 1. Identity Cards & Documents (Credit card / College ID ratio is ~1.58, dense horizontal text lines)
    if 1.35 <= aspect_ratio <= 1.85 and edge_density > 0.02 and h_v_ratio > 0.8:
        return {
            "category": "Documents & Cards",
            "title": f"{dominant_color} Student ID / College Card",
            "tags": ["document", "id card", "identity", "card", "credential", dominant_color.lower()],
            "confidence": 88
        }
    
    if 1.25 <= aspect_ratio <= 1.65 and edge_density > 0.04:
        return {
            "category": "Documents & Cards",
            "title": f"{dominant_color} ID Card / Document",
            "tags": ["document", "card", "id", "identity", dominant_color.lower()],
            "confidence": 82
        }

    # 2. Wallets & Cardholders (Compact rectangle, dark leather/fabric)
    if 1.1 <= aspect_ratio <= 1.55 and dominant_color in ["Black", "Brown", "Gray", "Navy Blue"] and edge_density < 0.05:
        return {
            "category": "Bags & Luggage",
            "title": f"{dominant_color} Leather Wallet / Purse",
            "tags": ["wallet", "leather", "purse", "cardholder", "carrier", dominant_color.lower()],
            "confidence": 78
        }

    # 3. Keys / Keychains (High contrast variance, metallic/specular highlights, intricate contours)
    laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    if num_contours > 80 and laplacian_var > 300:
        return {
            "category": "Accessories",
            "title": f"{dominant_color} Keys / Keychain Accessory",
            "tags": ["keys", "keychain", "metal", "accessory", dominant_color.lower()],
            "confidence": 76
        }

    # 4. Water Bottles & Tumblers (Elongated aspect ratio > 2.0)
    if aspect_ratio >= 2.0 and edge_density < 0.035:
        return {
            "category": "Personal Items",
            "title": f"{dominant_color} Water Bottle / Flask",
            "tags": ["bottle", "flask", "drinkware", "personal", dominant_color.lower()],
            "confidence": 80
        }

    # 5. Books & Academic Notebooks (Textured surface, book shape)
    if 1.25 <= aspect_ratio <= 1.55 and edge_density >= 0.015:
        return {
            "category": "Books & Stationery",
            "title": f"{dominant_color} Book / Notebook",
            "tags": ["book", "notebook", "stationery", "academic", dominant_color.lower()],
            "confidence": 79
        }

    # 6. Electronics / Mobile Accessories (Black/Silver sleek finish)
    if dominant_color in ["Black", "Silver", "Gray", "Navy Blue"]:
        return {
            "category": "Electronics",
            "title": f"{dominant_color} Electronic Device / Gadget",
            "tags": ["electronics", "device", "accessory", "gadget", dominant_color.lower()],
            "confidence": 74
        }

    # 7. Clothing & Fabrics
    return {
        "category": "Clothing",
        "title": f"{dominant_color} Apparel / Personal Item",
        "tags": ["clothing", "apparel", "wearable", "personal", dominant_color.lower()],
        "confidence": 70
    }

def classify_image_core(image, filename=""):
    dominant_color = get_dominant_color(image)
    detected_objects = run_yolo_detection(image)

    # Check filename hints first if provided
    filename_lower = filename.lower()
    if filename_lower:
        KEYWORD_MAPPINGS = [
            (["laptop", "notebook", "thinkpad", "macbook", "dell", "hp", "lenovo", "asus"], ("Electronics", "Laptop", ["electronics", "laptop", "computer"])),
            (["phone", "iphone", "samsung", "android", "mobile", "redmi", "oneplus", "pixel"], ("Electronics", "Smartphone", ["electronics", "phone", "smartphone"])),
            (["earphone", "headphone", "buds", "airpods", "charger", "cable", "powerbank"], ("Electronics", "Electronic Accessory", ["electronics", "accessory", "audio"])),
            (["backpack", "bag", "rucksack", "tote", "duffel"], ("Bags & Luggage", "Backpack", ["bag", "backpack", "carrier"])),
            (["wallet", "purse", "billfold", "clutch"], ("Bags & Luggage", "Wallet / Cardholder", ["wallet", "purse", "bag"])),
            (["watch", "smartwatch", "casio", "titan", "fastrack", "fossil", "apple watch"], ("Accessories", "Wristwatch", ["watch", "accessory", "smartwatch"])),
            (["key", "keychain", "keys"], ("Accessories", "Keys / Keychain", ["keys", "keychain", "metal"])),
            (["glasses", "sunglasses", "spectacles", "lenskart"], ("Accessories", "Glasses / Eyewear", ["glasses", "eyewear", "accessory"])),
            (["card", "id", "usn", "aadhaar", "license", "pan", "badge", "certificate"], ("Documents & Cards", "Identity / ID Card", ["document", "id card", "identity"])),
            (["bottle", "flask", "thermos", "tupperware", "milton"], ("Personal Items", "Water Bottle / Flask", ["bottle", "drinkware", "personal"])),
            (["umbrella"], ("Personal Items", "Umbrella", ["umbrella", "personal", "utility"])),
            (["book", "textbook", "notebook", "notes", "binder", "pen", "pencil"], ("Books & Stationery", "Book / Stationery", ["book", "stationery", "notebook"])),
            (["jacket", "hoodie", "sweater", "shirt", "coat", "shoe", "sneaker"], ("Clothing", "Clothing / Apparel", ["clothing", "apparel", "wearable"])),
            (["racket", "bat", "ball", "helmet", "cricket", "badminton"], ("Sports Equipment", "Sports Equipment", ["sports", "equipment", "fitness"]))
        ]
        for kw_list, (cat, title_kw, tags_kw) in KEYWORD_MAPPINGS:
            if any(k in filename_lower for k in kw_list):
                return {
                    "category": cat,
                    "title": f"{dominant_color} {title_kw}",
                    "tags": list(set(tags_kw + [dominant_color.lower()])),
                    "confidence": 92,
                    "dominantColor": dominant_color,
                    "method": "keyword_confirmed"
                }

    # If YOLO detected one of the COCO classes
    if detected_objects:
        top_obj = detected_objects[0]
        lbl = top_obj["label"]
        if lbl in COCO_MAP:
            cat_name, item_title, item_tags = COCO_MAP[lbl]
            conf = int(min(max(top_obj["confidence"] * 100, 68), 99))
            return {
                "category": cat_name,
                "title": f"{dominant_color} {item_title}",
                "tags": list(set(item_tags + [dominant_color.lower(), lbl])),
                "confidence": conf,
                "dominantColor": dominant_color,
                "yoloDetections": detected_objects,
                "method": "yolov5_dnn"
            }

    # Perceptual & geometric contour analysis
    perceptual = classify_perceptual_features(image, dominant_color)
    perceptual["dominantColor"] = dominant_color
    perceptual["yoloDetections"] = detected_objects
    perceptual["method"] = "perceptual_cv"
    return perceptual

@app.route('/classify', methods=['POST'])
def classify():
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400
        
    file = request.files['image']
    filename = request.form.get('filename', '').lower()
    
    try:
        file_bytes = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
    except Exception as e:
        return jsonify({"error": f"Failed to read image: {e}"}), 400
        
    if image is None:
        return jsonify({"error": "Could not decode image"}), 400

    result = classify_image_core(image, filename)
    return jsonify(result)

@app.route('/classify-batch', methods=['POST'])
def classify_batch():
    """
    Ensemble classifier across multiple uploaded images.
    Combines predictions from multiple angles to yield the most accurate category & composite title.
    """
    images_to_process = []
    
    # 1. From multipart files
    for key in request.files:
        f = request.files[key]
        try:
            file_bytes = np.frombuffer(f.read(), np.uint8)
            img = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
            if img is not None:
                images_to_process.append((img, f.filename or ''))
        except Exception:
            pass

    # 2. From JSON base64 array if sent as JSON
    if not images_to_process and request.is_json:
        data = request.get_json() or {}
        b64_list = data.get('images', [])
        for item in b64_list:
            try:
                b64_str = item.split(';base64,').pop() if isinstance(item, str) else item.get('data', '')
                filename = item.get('filename', '') if isinstance(item, dict) else ''
                buf = np.frombuffer(base64.b64decode(b64_str), np.uint8)
                img = cv2.imdecode(buf, cv2.IMREAD_COLOR)
                if img is not None:
                    images_to_process.append((img, filename))
            except Exception:
                pass

    if not images_to_process:
        return jsonify({"error": "No valid images provided"}), 400

    individual_results = []
    category_votes = {}
    all_tags = set()
    dominant_colors = []

    for img, fname in images_to_process:
        res = classify_image_core(img, fname)
        individual_results.append(res)
        cat = res["category"]
        conf = res["confidence"]
        category_votes[cat] = category_votes.get(cat, 0) + conf
        for t in res.get("tags", []):
            all_tags.add(t)
        if res.get("dominantColor"):
            dominant_colors.append(res["dominantColor"])

    # Determine best category by weighted confidence sum
    best_category = max(category_votes.items(), key=lambda x: x[1])[0]

    # Find best result matching that category
    matching_results = [r for r in individual_results if r["category"] == best_category]
    matching_results.sort(key=lambda x: x["confidence"], reverse=True)
    best_res = matching_results[0] if matching_results else individual_results[0]

    # Boost confidence when multiple images agree
    agreement_count = sum(1 for r in individual_results if r["category"] == best_category)
    final_confidence = min(best_res["confidence"] + (agreement_count - 1) * 6, 99)

    return jsonify({
        "success": True,
        "category": best_category,
        "title": best_res["title"],
        "tags": list(all_tags)[:8],
        "confidence": final_confidence,
        "dominantColor": best_res.get("dominantColor", dominant_colors[0] if dominant_colors else "Black"),
        "imagesAnalyzed": len(images_to_process),
        "breakdown": individual_results
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "ok",
        "service": "yolo_classifier",
        "modelLoaded": net is not None,
        "classesCount": len(classes)
    })

@app.route('/redact-pii', methods=['POST'])
def redact_pii():
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400
    file = request.files['image']
    try:
        file_bytes = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
    except Exception as e:
        return jsonify({"error": f"Failed to decode image: {e}"}), 400
    if image is None:
        return jsonify({"error": "Invalid image"}), 400

    h, w = image.shape[:2]
    redacted_image = image.copy()
    faces_detected = 0

    if face_cascade is not None:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=4, minSize=(30, 30))
        for (x, y, fw, fh) in faces:
            faces_detected += 1
            face_roi = redacted_image[y:y+fh, x:x+fw]
            ksize = max(51, (fw // 3) * 2 + 1)
            blurred = cv2.GaussianBlur(face_roi, (ksize, ksize), 30)
            redacted_image[y:y+fh, x:x+fw] = blurred
            cv2.rectangle(redacted_image, (x, y), (x+fw, y+fh), (0, 245, 255), 2)
            cv2.putText(redacted_image, "[PII PROTECTED]", (x, max(15, y - 6)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 245, 255), 1, cv2.LINE_AA)

    _, buffer = cv2.imencode('.jpg', redacted_image, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    b64_str = base64.b64encode(buffer).decode('utf-8')
    data_uri = f"data:image/jpeg;base64,{b64_str}"

    return jsonify({
        "success": True,
        "facesRedacted": faces_detected,
        "redactedImage": data_uri,
        "dimensions": {"width": w, "height": h}
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=False)
