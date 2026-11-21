import os
import pymupdf

def generate_abstract_pdf():
    pdf_path = r"e:\UniRetrieve\UniRetrieve_Project_Abstract.pdf"
    
    # 1. Page dimensions: A4 in points (595.28 x 841.89)
    page_width = 595.28
    page_height = 841.89
    mediabox = pymupdf.Rect(0, 0, page_width, page_height)
    
    # Border exact coordinates from attachment page 5:
    # Rect(57.5996, 57.6003, 537.681, 784.299)
    border_rect = pymupdf.Rect(57.60, 57.60, 537.68, 784.30)
    border_width = 2.83466  # 1.0 mm
    
    # Text content area inside border:
    # Left: 90.0 pt (1.25 in), Right: 523.28 pt (1.0 in from right edge)
    # Top: 95.0 pt (title baseline ~121 pt, matching original template), Bottom: 765.0 pt
    content_rect = pymupdf.Rect(90.0, 95.0, 523.28, 765.0)
    
    # HTML formatted content with CSS
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="utf-8">
    <style>
      @page {{
        size: 595.28pt 841.89pt;
        margin: 0;
      }}
      * {{
        box-sizing: border-box;
      }}
      body {{
        margin: 0;
        padding: 0;
        font-family: 'Times-Roman', 'Times New Roman', serif;
        color: #000000;
        background-color: #ffffff;
      }}
      .abstract-heading {{
        font-family: 'Times-Bold', 'Times New Roman', serif;
        font-weight: bold;
        font-size: 20.66pt;
        text-align: center;
        margin-top: 0pt;
        margin-bottom: 36pt;
        letter-spacing: 0.8pt;
      }}
      p {{
        font-family: 'Times-Roman', 'Times New Roman', serif;
        font-size: 11.96pt;
        line-height: 1.45;
        text-align: justify;
        text-indent: 17.56pt;
        margin-top: 0pt;
        margin-bottom: 12pt;
      }}
      .bold-title {{
        font-family: 'Times-Bold', 'Times New Roman', serif;
        font-weight: bold;
      }}
    </style>
    </head>
    <body>
      <div class="abstract-heading">ABSTRACT</div>
      
      <p>
        University campuses are active educational environments where high daily mobility across academic blocks, research laboratories, central libraries, cafeterias, and residential hostels frequently leads to the loss of personal belongings. Everyday articles such as student identification cards, laptops, mobile phones, wallets, chargers, and academic materials are regularly misplaced. Conventional lost-and-found procedures rely on decentralized, manual mechanisms including physical notice boards, siloed register books at security checkpoints, and informal communication channels. These traditional practices are inefficient, suffer from substantial communication delays, lack structured record management, and lack proper ownership verification mechanisms, which can lead to false claims, unauthorized handovers, and a high proportion of unclaimed assets.
      </p>

      <p>
        To address these limitations, <span class="bold-title">Uni-Retrieve: Centralized Asset Recovery System for University</span> is developed as a centralized web-based platform to streamline, secure, and automate campus-wide asset recovery. The system provides a unified digital interface where users can report lost or found items with comprehensive details, including categorical classification, descriptive narratives, photographic evidence, and location coordinates. Machine Learning algorithms support automated item classification, while Natural Language Processing techniques—specifically Sentence-BERT (all-MiniLM-L6-v2) and Cosine Similarity—compute semantic embeddings from descriptions to identify and rank potential matches between lost and found reports. Geospatial processing using the Haversine distance formulation across campus coordinates enables proximity-based correlation to assist users in locating misplaced belongings. To ensure that items are returned exclusively to their rightful owners, the system incorporates role-based access control and secure ownership verification protocols. Furthermore, Ethereum-based smart contracts implemented in Solidity maintain immutable, tamper-resistant transaction records of item claims and custody transitions, ensuring end-to-end transparency and operational integrity.
      </p>

      <p>
        The primary objective of Uni-Retrieve is to eliminate manual overhead, simplify item discovery, enhance match accuracy, and establish a reliable, transparent, and auditable asset recovery infrastructure. By consolidating multimodal reporting, semantic search, geospatial mapping, and blockchain-based ledger verification into a cohesive platform, Uni-Retrieve significantly improves the overall recovery rate, reduces recovery time, and provides a secure lost-and-found management solution for university campuses.
      </p>
    </body>
    </html>
    """
    
    temp_pdf = r"e:\UniRetrieve\temp_abstract.pdf"
    writer = pymupdf.DocumentWriter(temp_pdf)
    story = pymupdf.Story(html=html_content)
    
    more = 1
    page_count = 0
    while more:
        dev = writer.begin_page(mediabox)
        more, _ = story.place(content_rect)
        story.draw(dev)
        writer.end_page()
        page_count += 1
        if page_count > 5:
            break
            
    writer.close()
    del writer
    
    print(f"Rendered story into {page_count} page(s).")
    
    # Open temp pdf and verify
    doc = pymupdf.open(temp_pdf)
    print(f"Total pages in doc: {len(doc)}")
    assert len(doc) == 1, f"Expected 1 page, got {len(doc)}"
        
    page = doc[0]
    page.draw_rect(border_rect, color=(0, 0, 0), width=border_width)
    
    # Save final PDF
    doc.save(pdf_path)
    doc.close()
    
    if os.path.exists(temp_pdf):
        os.remove(temp_pdf)
        
    print(f"SUCCESS: Final PDF created at: {pdf_path}")
    print(f"File size: {os.path.getsize(pdf_path)} bytes")

if __name__ == "__main__":
    generate_abstract_pdf()
