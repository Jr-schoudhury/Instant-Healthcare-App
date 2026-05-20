export interface Hospital {
  id: string;
  name: string;
  distance: string;
  address: string;
  status: string;
  statusColor: 'green' | 'yellow' | 'blue' | 'red' | string;
  doctorsCount: number;
  bedsCount: number;
  tags: string[];
  lat: number;
  lng: number;
}

export interface PriceComparison {
  pharmacy: string;
  price: string;
  status: string;
  statusColor: string;
  distance: string;
}

export interface NearestPharmacy {
  name: string;
  walkTime: string;
  availability: string;
}

export interface Medication {
  id: string;
  name: string;
  subtitle: string;
  activeIngredient: string;
  category: string;
  genericOption: string;
  brandName: string;
  imageUrl: string;
  priceComparison: PriceComparison[];
  nearestPharmacy: NearestPharmacy;
}

export interface Appointment {
  id: string;
  doctorName: string;
  department: string;
  time: string;
  status: string;
  type: string;
  canCheckIn?: boolean;
}

export interface ChatMessage {
  sender: 'doctor' | 'patient' | 'hospital' | string;
  text: string;
  time: string;
}

export interface FileAttachment {
  name: string;
  size: string;
  type: string;
}

export interface ChatChannel {
  id: string;
  name: string;
  avatarUrl: string;
  specialty: string;
  time: string;
  lastMessage: string;
  unread: boolean;
  chatHistory: ChatMessage[];
  fileAttachment?: FileAttachment;
}

export interface VitalsDay {
  date: string;
  heartRate: number;
  bloodPressure: string;
  oxygen: number;
  steps: number;
}
