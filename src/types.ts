export type UserRole = "donor" | "hospital" | "patient" | "admin";

export interface UserDoc {
  uid: string;
  email: string;
  role: UserRole;
  fullName?: string;
  phoneNumber?: string;
  district?: string;
  area?: string;
  createdAt: any; // Firestore Timestamp or Date
}

export interface DonorProfile {
  uid: string;
  fullName: string;
  email: string;
  bloodGroup: string;
  phoneNumber: string;
  division?: string;
  district: string;
  area: string; // used for upazila / area
  availability: "available" | "busy";
  lastDonationDate: string; // e.g. "2026-05-15" or ""
  createdAt: any;
  updatedAt: any;
}

export interface HospitalProfile {
  uid: string;
  hospitalName: string;
  contactPerson: string;
  phoneNumber: string;
  division?: string;
  district: string;
  area: string; // used for upazila / area
  address: string;
  createdAt: any;
  updatedAt: any;
}

export interface EmergencyRequest {
  id: string;
  bloodGroup: string;
  hospitalName: string;
  division?: string;
  district: string;
  area: string; // used for upazila / area
  contactNumber: string;
  notes: string;
  status: "active" | "completed";
  createdBy: string; // uid of creator
  createdAt: any;
  updatedAt: any;
}

// Bangladesh geography hierarchy (Division -> District -> Upazila/Area)
export const BANGLADESH_GEOGRAPHY: {
  [division: string]: {
    [district: string]: string[];
  };
} = {
  "Dhaka": {
    "Dhaka": ["Mirpur", "Dhanmondi", "Gulshan", "Uttara", "Banani", "Motijheel", "Tejgaon", "Mohammadpur", "Savar", "Badda", "Khilgaon", "Keraniganj", "Dhamrai"],
    "Gazipur": ["Gazipur Sadar", "Kaliakair", "Sreepur", "Kapasia", "Kaliganj"],
    "Narayanganj": ["Narayanganj Sadar", "Araihazar", "Bandar", "Rupganj", "Sonargaon", "Siddhirganj"],
    "Faridpur": ["Faridpur Sadar", "Bhanga", "Boalmari", "Alfadanga", "Charbhadrasan", "Madukhali", "Nagarkanda", "Sadarpur", "Saltha"],
    "Gopalganj": ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"],
    "Kishoreganj": ["Kishoreganj Sadar", "Astagram", "Bajitpur", "Bhairab", "Hossainpur", "Itna", "Karimgonj", "Katiadi", "Kuliarchar", "Mithamain", "Nikli", "Pakundia", "Tarail"],
    "Madaripur": ["Madaripur Sadar", "Kalkini", "Rajoir", "Shibchar"],
    "Manikganj": ["Manikganj Sadar", "Singair", "Shibalaya", "Saturia", "Harirampur", "Gheor", "Daulatpur"],
    "Munshiganj": ["Munshiganj Sadar", "Srinagar", "Sirajdikhan", "Lauhajang", "Tongibari", "Gajaria"],
    "Narsingdi": ["Narsingdi Sadar", "Belabo", "Monohardi", "Palash", "Raipura", "Shibpur"],
    "Rajbari": ["Rajbari Sadar", "Baliakandi", "Goalandaghat", "Pangsha", "Kalukhali"],
    "Shariatpur": ["Shariatpur Sadar", "Damudya", "Gosairhat", "Naria", "Zajira", "Bhedarganj"],
    "Tangail": ["Tangail Sadar", "Gopalpur", "Basail", "Bhuapur", "Delduar", "Ghatail", "Kalihati", "Madhupur", "Mirzapur", "Nagarpur", "Sakhipur", "Dhanbari"]
  },
  "Chattogram": {
    "Chattogram": ["Halishahar", "Agrabad", "Khulshi", "Patenga", "Nasirabad", "GEC", "Chawkbazar", "Muradpur", "Hathazari", "Sandwip", "Patiya", "Raozan", "Anwara", "Boalkhali", "Chandanaish", "Fatikchhari", "Lohagara", "Mirsharai", "Rangunia", "Sitakunda"],
    "Cox's Bazar": ["Cox's Bazar Sadar", "Chakaria", "Teknaf", "Ukhiya", "Ramu", "Pekua", "Kutubdia", "Maheshkhali"],
    "Feni": ["Feni Sadar", "Chhagalnaiya", "Parshuram", "Daganbhuiyan", "Sonagazi", "Fulgazi"],
    "Bandarban": ["Bandarban Sadar", "Thanchi", "Lama", "Alikadam", "Naikhongchhari", "Rowangchhari", "Ruma"],
    "Brahmanbaria": ["Brahmanbaria Sadar", "Ashuganj", "Akhaura", "Bancharampur", "Bijoynagar", "Kasba", "Nabinagar", "Nasirnagar", "Sarail"],
    "Chandpur": ["Chandpur Sadar", "Faridganj", "Hajiganj", "Haymchar", "Kachua", "Matlab North", "Matlab South", "Shahrasti"],
    "Khagrachhari": ["Khagrachhari Sadar", "Dighinala", "Lakshmichhari", "Mahalchhari", "Manikchhari", "Matiranga", "Panchhari", "Ramgarh"],
    "Lakshmipur": ["Lakshmipur Sadar", "Kamalnagar", "Raipur", "Ramganj", "Ramgati"],
    "Noakhali": ["Noakhali Sadar", "Begumganj", "Chatkhil", "Companiganj", "Hatiya", "Senbagh", "Subarnachar", "Sonaimuri", "Kabirhat"],
    "Rangamati": ["Rangamati Sadar", "Bagaichhari", "Barkal", "Kawkhali", "Belaichhari", "Kaptai", "Juraichhari", "Langadu", "Naniarchar", "Rajasthali"],
    "Cumilla": ["Cumilla Sadar", "Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Daudkandi", "Debidwar", "Homna", "Laksam", "Muradnagar", "Nangalkot", "Titas", "Meghna", "Monohargonj", "Sadarsouth"]
  },
  "Sylhet": {
    "Sylhet": ["Ambarkhana", "Zindabazar", "Shibgonj", "Uposhohor", "Bandar Bazar", "Beanibazar", "Golapganj", "Balaganj", "Fenchuganj", "Jaintiapur", "Gowainghat", "Kanaighat", "Zakiganj", "Companiganj"],
    "Moulvibazar": ["Moulvibazar Sadar", "Sreemangal", "Kulaura", "Barlekha", "Rajnagar", "Kamalganj", "Juri"],
    "Habiganj": ["Habiganj Sadar", "Bahubal", "Baniyachong", "Chunarughat", "Ajmiriganj", "Lakhai", "Madhabpur", "Nabiganj", "Sayestaganj"],
    "Sunamganj": ["Sunamganj Sadar", "South Sunamganj", "Bishwamandarpur", "Chhatak", "Derai", "Dharamapasha", "Dowarabazar", "Jagannathpur", "Jamalganj", "Sullah", "Tahirpur"]
  },
  "Rajshahi": {
    "Rajshahi": ["Boalia", "Motihar", "Sopura", "Kazihata", "Godagari", "Puthia", "Bagha", "Bagmara", "Charghat", "Durgapur", "Mohanpur", "Tanore"],
    "Bogura": ["Bogura Sadar", "Sherpur", "Shajahanpur", "Kahaloo", "Gabtali", "Dupchanchia", "Adamdighi", "Dhupchanchia", "Nandigram", "Sariakandi", "Sonatola", "Shibganj"],
    "Joypurhat": ["Joypurhat Sadar", "Akkelpur", "Kalai", "Khetlal", "Panchbibi"],
    "Naogaon": ["Naogaon Sadar", "Atrai", "Badalgachhi", "Dhamoirhat", "Manda", "Mahadebpur", "Niamatpur", "Patnitala", "Porsha", "Raninagar", "Sapahar"],
    "Natore": ["Natore Sadar", "Bagatipara", "Baraigram", "Gurudaspur", "Lalpur", "Singra"],
    "Chapainawabganj": ["Chapainawabganj Sadar", "Bholahat", "Gomastapur", "Nachole", "Shibganj"],
    "Pabna": ["Pabna Sadar", "Atgharia", "Bera", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Santhia", "Sujanagar"],
    "Sirajganj": ["Sirajganj Sadar", "Belkuchi", "Chauhali", "Kamarkhanda", "Kazipur", "Rayganj", "Shahjadpur", "Tarash", "Ullahpara"]
  },
  "Khulna": {
    "Khulna": ["Khalishpur", "Boyra", "Sonadanga", "Rupsha", "Daulatpur", "Dumuria", "Batiaghata", "Dacope", "Phultala", "Koyra", "Paikgachha", "Terokhada"],
    "Jessore": ["Jessore Sadar", "Jhikargachha", "Keshabpur", "Abhaynagar", "Manirampur", "Bagherpara", "Chaugachha", "Sharsha"],
    "Bagerhat": ["Bagerhat Sadar", "Chitalmari", "Fakirhat", "Kachua", "Mollahat", "Mongla", "Morrelganj", "Rampal", "Sarankhola"],
    "Chuadanga": ["Chuadanga Sadar", "Alamdanga", "Damurhuda", "Jibannagar"],
    "Jhenaidah": ["Jhenaidah Sadar", "Harakunda", "Kaliganj", "Kotchandpur", "Maheshpur", "Shailkupa"],
    "Kushtia": ["Kushtia Sadar", "Kumarkhali", "Khoksa", "Mirpur", "Daulatpur", "Bheramara"],
    "Magura": ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"],
    "Meherpur": ["Meherpur Sadar", "Gangni", "Mujibnagar"],
    "Narail": ["Narail Sadar", "Lohagara", "Kalia"],
    "Satkhira": ["Satkhira Sadar", "Assasuni", "Debhata", "Kalaroa", "Kaliganj", "Shyamnagar", "Tala"]
  },
  "Barisal": {
    "Barisal": ["Sadar Road", "Natullabad", "Chowmatha", "Bakerganj", "Banaripara", "Wazirpur", "Agailjhara", "Babuganj", "Gournadi", "Hizla", "Mehendiganj", "Muladi"],
    "Patuakhali": ["Patuakhali Sadar", "Galachipa", "Kalapara", "Kuakata", "Bauphal", "Dashmina", "Dumki", "Mirzaganj"],
    "Barguna": ["Barguna Sadar", "Amtali", "Bamna", "Betagi", "Patharghata", "Taltali"],
    "Bhola": ["Bhola Sadar", "Burhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"],
    "Jhalokati": ["Jhalokati Sadar", "Kathalia", "Nalchity", "Rajapur"],
    "Pirojpur": ["Pirojpur Sadar", "Bhandaria", "Kawkhali", "Mathbaria", "Nazirpur", "Nesarabad", "Zianagar"]
  },
  "Rangpur": {
    "Rangpur": ["Dhap", "Modern Mor", "CO Bazar", "Mithapukur", "Pirganj", "Kaunia", "Badarganj", "Gangachara", "Taraganj", "Pirgachha"],
    "Dinajpur": ["Dinajpur Sadar", "Birganj", "Parbatipur", "Fulbari", "Ghoraghat", "Biral", "Bochaganj", "Chirirbandar", "Hakimpur", "Kaharole", "Khanshama", "Nawabganj"],
    "Gaibandha": ["Gaibandha Sadar", "Phulchhari", "Gobindaganj", "Palashbari", "Sadullapur", "Saghata", "Sundarganj"],
    "Kurigram": ["Kurigram Sadar", "Bhurungamari", "Char Rajibpur", "Chilmari", "Phulbari", "Rajarhat", "Rowmari", "Nageshwari", "Ulipur"],
    "Lalmonirhat": ["Lalmonirhat Sadar", "Aditmari", "Hatibandha", "Kaliganj", "Patgram"],
    "Nilphamari": ["Nilphamari Sadar", "Dimla", "Domar", "Jaldhaka", "Kishoreganj", "Syedpur"],
    "Panchagarh": ["Panchagarh Sadar", "Atwari", "Boda", "Debiganj", "Tetulia"],
    "Thakurgaon": ["Thakurgaon Sadar", "Baliadangi", "Haripur", "Ranisankail", "Pirganj"]
  },
  "Mymensingh": {
    "Mymensingh": ["Ganginarpar", "Town Hall", "Charpara", "Trishal", "Bhaluka", "Muktagachha", "Dhobaura", "Fulbaria", "Gaffargaon", "Haluaghat", "Ishwarganj", "Nandail", "Phulpur"],
    "Jamalpur": ["Jamalpur Sadar", "Dewanganj", "Sarishabari", "Melandaha", "Baxiganj", "Islampur", "Madarganj"],
    "Netrokona": ["Netrokona Sadar", "Atpara", "Barhatta", "Durgapur", "Khaliajuri", "Kalmakanda", "Kendir", "Madan", "Mohanganj", "Purbadhala"],
    "Sherpur": ["Sherpur Sadar", "Jhenaigati", "Nakla", "Nalitabari", "Sreebardi"]
  }
};

// Derived DISTRICTS_DATA for backwards compatibility
export const DISTRICTS_DATA: { [key: string]: string[] } = {};
Object.entries(BANGLADESH_GEOGRAPHY).forEach(([divName, districts]) => {
  Object.entries(districts).forEach(([distName, upazilas]) => {
    DISTRICTS_DATA[distName] = upazilas;
  });
});

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function findDivisionForDistrict(districtName: string): string {
  for (const [divName, districts] of Object.entries(BANGLADESH_GEOGRAPHY)) {
    if (Object.keys(districts).includes(districtName)) {
      return divName;
    }
  }
  return "Dhaka";
}
