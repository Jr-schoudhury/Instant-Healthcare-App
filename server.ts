import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI client:", error);
}

// In-memory Database to keep states interactive
let appointments = [
  {
    id: "1",
    doctorName: "Dr. Sadik Belal Sadi",
    department: "Cardiology Department, City Central",
    time: "Tomorrow, 10:30 AM",
    status: "Confirmed",
    type: "In-person",
    canCheckIn: true
  },
  {
    id: "2",
    doctorName: "Dr. Lahibur Rahman Chowdhury",
    department: "General Practice - Video Visit",
    time: "Oct 24, 2:15 PM",
    status: "Remote",
    type: "Remote",
    canCheckIn: false
  }
];

let vitalsHistory = [
  { date: "May 16", heartRate: 74, bloodPressure: "118/79", oxygen: 98, steps: 7200 },
  { date: "May 17", heartRate: 70, bloodPressure: "120/82", oxygen: 99, steps: 8100 },
  { date: "May 18", heartRate: 75, bloodPressure: "122/80", oxygen: 97, steps: 6400 },
  { date: "May 19", heartRate: 73, bloodPressure: "119/81", oxygen: 98, steps: 9000 },
  { date: "May 20", heartRate: 72, bloodPressure: "120/80", oxygen: 98, steps: 8400 }
];

let messages = [
  {
    id: "consult-1",
    name: "Dr. Arif Shahriar",
    avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
    specialty: "Cardiology",
    time: "14:32",
    lastMessage: "Your lab results are ready for review...",
    unread: true,
    chatHistory: [
      { sender: "doctor", text: "Hello Bemari, hope you are doing well.", time: "14:30" },
      { sender: "doctor", text: "Your lab results are ready for review...", time: "14:32" }
    ]
  },
  {
    id: "consult-2",
    name: "IBN SINA HOSPITAL",
    avatarUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=200",
    specialty: "Care Coordinator",
    time: "Yesterday",
    lastMessage: "The appointment for next Tuesday is confirmed.",
    unread: false,
    chatHistory: [
      { sender: "hospital", text: "The appointment for next Tuesday is confirmed.", time: "Yesterday" }
    ]
  },
  {
    id: "consult-3",
    name: "Dr. Fahad Chowdhury",
    avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
    specialty: "Internal Medicine",
    time: "Mon",
    lastMessage: "Please continue the current medication daily.",
    unread: false,
    chatHistory: [
      { sender: "doctor", text: "Please continue the current medication daily.", time: "Monday 10:00" }
    ]
  },
  {
    id: "consult-4",
    name: "Dr. Suzael Choudhury",
    avatarUrl: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=200",
    specialty: "Active Now",
    time: "14:32",
    lastMessage: "Yes, let's bump it to 2000 IU daily...",
    unread: false,
    chatHistory: [
      { sender: "patient", text: "Dr. Suzael, should I increase my vitamin D dosage?", time: "14:28" },
      { sender: "doctor", text: "Yes, let's bump it to 2000 IU daily for the next month. I've sent the updated prescription to your pharmacy list. You should see it in the 'Meds' tab shortly.", time: "14:32" }
    ],
    fileAttachment: {
      name: "Lab_Report_V7.pdf",
      size: "1.2 MB",
      type: "PDF Document"
    }
  },
  {
    id: "consult-ai",
    name: "CityHealth AI Advisor",
    avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200",
    specialty: "Generative Health AI Assistant",
    time: "Now",
    lastMessage: "Ask me anything about medicines or test results.",
    unread: false,
    chatHistory: [
      { sender: "doctor", text: "Hi! I am the CityHealth AI Advisor powered by Google Gemini. Feel free to ask me queries about generic medicines, resource availabilities, checking symptoms, or explaining diagnosis results.", time: "Now" }
    ]
  }
];

// static hospitals source
const hospitalsList = [
  {
    id: "hosp-1",
    name: "Sylhet Osmani Medical Hospital",
    distance: "0.8 miles away",
    address: "Medical Road, Kajolshah, Sylhet, Bangladesh",
    status: "Low Wait Time",
    statusColor: "green", // green = Success Green badge
    doctorsCount: 14,
    bedsCount: 8,
    tags: ["ER", "Trauma II"],
    lat: 24.8998,
    lng: 91.8516
  },
  {
    id: "hosp-2",
    name: "Popular Medical Hospital",
    distance: "2.4 miles away",
    address: "Subhanighat, Sylhet, Bangladesh",
    status: "High Capacity",
    statusColor: "blue", // teal/blue capacity marker
    doctorsCount: 5,
    bedsCount: 42,
    tags: ["Maternity", "NICU"],
    lat: 24.8872,
    lng: 91.8791
  },
  {
    id: "hosp-3",
    name: "Oasis Medical Hospital",
    distance: "4.1 miles away",
    address: "Medical Road, Kajolshah, Sylhet, Bangladesh",
    status: "Standard Flow",
    statusColor: "gray",
    doctorsCount: 21,
    bedsCount: 12,
    tags: ["Surgical", "Orthopedics"],
    lat: 24.9015,
    lng: 91.8540
  }
];

// static medicines
const medicationsList = [
  {
    id: "med-1",
    name: "Amoxicillin",
    subtitle: "BROAD-SPECTRUM ANTIBIOTIC",
    activeIngredient: "Amoxicillin Trihydrate (500mg)",
    category: "Antibiotics",
    genericOption: "Amoxil (Standard)",
    brandName: "Moxatag (Premium)",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=600",
    priceComparison: [
      { pharmacy: "Mount Adora", price: "75.80", status: "In Stock", statusColor: "green", distance: "0.4 miles away" },
      { pharmacy: "Al-Haramain Hospital", price: "78.00", status: "Low Stock", statusColor: "yellow", distance: "1.2 miles away" },
      { pharmacy: "National Heart Foundation", price: "80.00", status: "Out of Stock", statusColor: "red", distance: "2.8 miles away" }
    ],
    nearestPharmacy: { name: "City Pharma", walkTime: "8 mins walk", availability: "High Availability" }
  },
  {
    id: "med-2",
    name: "Paracetamol",
    subtitle: "ANALGESIC & ANTIPYRETIC",
    activeIngredient: "Acetaminophen (500mg)",
    category: "Pain Relief",
    genericOption: "Ace (Standard)",
    brandName: "Napa (Premium)",
    imageUrl: "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=600",
    priceComparison: [
      { pharmacy: "Mount Adora", price: "12.00", status: "In Stock", statusColor: "green", distance: "0.4 miles away" },
      { pharmacy: "Al-Haramain Hospital", price: "10.50", status: "In Stock", statusColor: "green", distance: "1.2 miles away" },
      { pharmacy: "National Heart Foundation", price: "11.00", status: "In Stock", statusColor: "green", distance: "2.8 miles away" }
    ],
    nearestPharmacy: { name: "City Central Pharmacy", walkTime: "4 mins walk", availability: "High Availability" }
  },
  {
    id: "med-3",
    name: "Metformin Hydrochloride",
    subtitle: "ORAL ANTIDIABETIC AGENT",
    activeIngredient: "Metformin HCl (850mg)",
    category: "Diabetes",
    genericOption: "Glucophage (Standard)",
    brandName: "Fortamet (Premium)",
    imageUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=600",
    priceComparison: [
      { pharmacy: "Mount Adora", price: "45.00", status: "In Stock", statusColor: "green", distance: "0.4 miles away" },
      { pharmacy: "Al-Haramain Hospital", price: "48.00", status: "Low Stock", statusColor: "yellow", distance: "1.2 miles away" },
      { pharmacy: "National Heart Foundation", price: "42.50", status: "Out of Stock", statusColor: "red", distance: "2.8 miles away" }
    ],
    nearestPharmacy: { name: "Green Pharma Ltd", walkTime: "12 mins walk", availability: "Standard Availability" }
  },
  {
    id: "med-4",
    name: "Vitamin C",
    subtitle: "DIETARY SUPPLEMENT",
    activeIngredient: "Ascorbic Acid (1000mg)",
    category: "Vitamins",
    genericOption: "C-Vit (Standard)",
    brandName: "Redoxon (Premium)",
    imageUrl: "https://images.unsplash.com/photo-1616679911721-eff6eec18fcd?auto=format&fit=crop&q=80&w=600",
    priceComparison: [
      { pharmacy: "Mount Adora", price: "120.00", status: "In Stock", statusColor: "green", distance: "0.4 miles away" },
      { pharmacy: "Al-Haramain Hospital", price: "115.00", status: "In Stock", statusColor: "green", distance: "1.2 miles away" },
      { pharmacy: "National Heart Foundation", price: "125.00", status: "Low Stock", statusColor: "yellow", distance: "2.8 miles away" }
    ],
    nearestPharmacy: { name: "City Pharma", walkTime: "8 mins walk", availability: "High Availability" }
  }
];

// Hospital data endpoint
app.get("/api/hospitals", (req, res) => {
  res.json(hospitalsList);
});

// Medications endpoint
app.get("/api/medications", (req, res) => {
  res.json(medicationsList);
});

// Vitals history endpoint
app.get("/api/vitals", (req, res) => {
  res.json(vitalsHistory);
});

// Appointments REST routes
app.get("/api/appointments", (req, res) => {
  res.json(appointments);
});

app.post("/api/appointments", (req, res) => {
  const { doctorName, department, time, type } = req.body;
  if (!doctorName || !time) {
    return res.status(400).json({ error: "Doctor name and time are required." });
  }

  const newAppt = {
    id: (appointments.length + 1).toString(),
    doctorName,
    department: department || "General Clinic Unit",
    time,
    status: "Confirmed",
    type: type || "In-person",
    canCheckIn: true
  };

  appointments.unshift(newAppt);
  res.status(201).json(newAppt);
});

// Delete appointment
app.delete("/api/appointments/:id", (req, res) => {
  const id = req.params.id;
  appointments = appointments.filter(a => a.id !== id);
  res.json({ success: true });
});

// Messages REST endpoints
app.get("/api/messages", (req, res) => {
  res.json(messages);
});

app.post("/api/messages/:id", async (req, res) => {
  const channelId = req.params.id;
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Plain text cannot be empty" });
  }

  const currentChannel = messages.find(m => m.id === channelId);
  if (!currentChannel) {
    return res.status(404).json({ error: "Message room not found" });
  }

  // Append patient's message
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

  const patientMsg = { sender: "patient", text, time: timeStr };
  currentChannel.chatHistory.push(patientMsg);
  currentChannel.time = timeStr;
  currentChannel.lastMessage = text;

  res.json({ success: true, channel: currentChannel });

  // If chat is with the AI Advisor, generate a real reply through Gemini!
  if (channelId === "consult-ai") {
    setTimeout(async () => {
      try {
        let aiReplyText = "I apologize, because of connection bounds I couldn't query my brains. Please try again soon!";
        if (ai) {
          const result = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `The patient Bemari asks: "${text}". Provide a helpful, concise, compassionate answer as the CityHealth AI Clinical Advisor. Give authentic health descriptions, suggestions, or drug overviews, but ALWAYS include a soft clinical disclaimer at the end that they should consult Dr. Suzael or Dr. Sadik for finalized advice. Keep response formatting clean and readable.`,
            config: {
              systemInstruction: "You are the CityHealth Connect AI Advisor, a pristine, clinical medical assistant. Provide incredibly accurate, concise, and helpful details on symptoms, drugs, wait times, and advice. Always sound authoritative yet deeply empathetic."
            }
          });
          if (result && result.text) {
            aiReplyText = result.text;
          }
        } else {
          // Mock intelligent responses if API key is not yet set up
          const lower = text.toLowerCase();
          if (lower.includes("amoxicillin") || lower.includes("antibiotic")) {
            aiReplyText = "Amoxicillin is a powerful broad-spectrum antibiotic. It is highly active against bacteria causing chest, ear, respiratory and skin infections. Make sure to complete the entire course as requested by Dr. Sarah Jenkins. *Disclaimer: Please confirm with your prescribing clinic before modifying intakes.*";
          } else if (lower.includes("heart") || lower.includes("bpm")) {
            aiReplyText = "Your standard heart rate is resting elegantly at 72 bpm. This shows healthy and active heart rhythm. Continue monitoring using your Health Snapshot! *Disclaimer: If you feel any chest pressure or abnormality, instantly tap the red Emergency Ambulance button.*";
          } else {
            aiReplyText = `Thank you for sharing your concerns regarding "${text}". As your CityHealth Assistant, I recommend checking wait times on the 'Hospitals' tab or consulting Dr. Suzael directly, who is currently online in this messages portal. Let me know if you would like me to explain any generic medicine options or describe the hospital services! *CityHealth AI Disclaimer: This information is for support only.*`;
          }
        }

        const aiMsgTime = new Date();
        const aiTimeStr = `${aiMsgTime.getHours().toString().padStart(2, "0")}:${aiMsgTime.getMinutes().toString().padStart(2, "0")}`;

        currentChannel.chatHistory.push({
          sender: "doctor",
          text: aiReplyText,
          time: aiTimeStr
        });
        currentChannel.time = aiTimeStr;
        currentChannel.lastMessage = aiReplyText.substring(0, 45) + (aiReplyText.length > 45 ? "..." : "");
        currentChannel.unread = true;

      } catch (err) {
        console.error("Gemini query error:", err);
      }
    }, 1200);
  } else {
    // Other doctor simulated responses
    setTimeout(() => {
      let customDocReply = "";
      if (channelId === "consult-4") {
        customDocReply = "Perfect! Let me know if you undergo any side effects. You can securely download your latest clinic lab sheets right above from our chat history anytime.";
      } else if (channelId === "consult-1") {
        customDocReply = "I am currently reviewing the metrics. I will update you with full recommendations by tomorrow morning. Please log your daily steps actively.";
      } else {
        customDocReply = "Understood. The care team has received your message and will update you shortly.";
      }

      const replyTime = new Date();
      const replyTimeStr = `${replyTime.getHours().toString().padStart(2, "0")}:${replyTime.getMinutes().toString().padStart(2, "0")}`;

      currentChannel.chatHistory.push({
        sender: "doctor",
        text: customDocReply,
        time: replyTimeStr
      });
      currentChannel.time = replyTimeStr;
      currentChannel.lastMessage = customDocReply;
      currentChannel.unread = true;
    }, 2500);
  }
});

// Setup Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CityHealth Connect Server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
