export const COLLEGES = [
  {
    id: 'sdmit_ujire',
    name: 'SDM Institute of Technology, Ujire',
    shortName: 'SDMIT, Ujire',
    domain: 'sdmit.in',
    location: {
      lat: 12.9965,
      lng: 75.3284,
      label: 'SDM Institute of Technology, Ujire, Dakshina Kannada'
    },
    defaultZoom: 16
  },
  {
    id: 'srinivas_mangalore',
    name: 'Srinivas University, Mangalore',
    shortName: 'Srinivas University, Mangalore',
    domain: 'srinivasuniversity.edu.in',
    location: {
      lat: 13.0108,
      lng: 74.7937,
      label: 'Srinivas University Campus, Mukka, Mangalore'
    },
    defaultZoom: 16
  },
  {
    id: 'ajiet_mangalore',
    name: 'A.J. Institute of Engineering and Technology, Mangalore',
    shortName: 'AJIET, Mangalore',
    domain: 'ajiet.edu.in',
    location: {
      lat: 12.9135,
      lng: 74.8465,
      label: 'AJIET Campus, Kottara Chowki, Mangalore'
    },
    defaultZoom: 16
  },
  {
    id: 'smvitm_bantakal',
    name: 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
    shortName: 'Shri Madhwa Vadiraja Institute of Technology and Management, bantakal, udupi',
    domain: 'sode-edu.in',
    location: {
      lat: 13.2573,
      lng: 74.8093,
      label: 'SMVITM Campus, Vishwothama Nagar, Bantakal, Udupi'
    },
    defaultZoom: 16
  },
  {
    id: 'klsvdit_haliyal',
    name: 'KLS Vishwanathrao Deshpande Institute of Technology, Haliyal',
    shortName: 'KLS Vishwanathrao Deshpande Institute of Technology, Haliyal',
    domain: 'klsvdit.edu.in',
    location: {
      lat: 15.3340,
      lng: 74.7645,
      label: 'KLS VDIT Campus, Udyog Vidya Nagar, Haliyal'
    },
    defaultZoom: 16
  },
  {
    id: 'kletech_hubli',
    name: 'KLE Technological University, Hubli',
    shortName: 'KLE Technological University, Hubli',
    domain: 'kletech.ac.in',
    location: {
      lat: 15.3677,
      lng: 75.1228,
      label: 'KLE Technological University, Vidyanagar, Hubballi'
    },
    defaultZoom: 16
  }
];

export const getCollegeById = (id) => {
  return COLLEGES.find(c => c.id === id) || COLLEGES[0];
};
