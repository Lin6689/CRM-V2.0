// Client accounts seed script — run once: node seed.js
// Har client ke liye neeche entry add karo, phir script chalao.
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

const SUPER_ADMIN = {
  name: "Super Admin",
  email: "admin@crm.com",
  password: "Admin@123",
  businessName: "CRM HQ",
};

// 👇 Naye client yahan add karo — email + password yahin set hota hai
const CLIENTS = [
  {
    name: "Client Owner",
    email: "client@gmail.com",
    password: "Client@123",
    businessName: "Client Business Name",
    address: "Client Shop Address",
  },
  {
  name: "Owner Name",
  email: "manish@gmail.com",
  password: "Manish@123",
  businessName: "Shop Name",
  address: "Shop Address",
},
{
  name: "ketan",
  email: "ketan@gmail.com",
  password: "Ketann@123",
  businessName: "Shop Name",
  address: "Shop Address",
},

];

(async () => {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI missing in .env");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);

  // Super admin (sirf ek baar banega)
  const saHash = await bcrypt.hash(SUPER_ADMIN.password, 10);
  const sa = await User.findOneAndUpdate(
    { email: SUPER_ADMIN.email },
    {
      name: SUPER_ADMIN.name,
      passwordHash: saHash,
      businessName: SUPER_ADMIN.businessName,
      role: "superadmin",
      businessId: new mongoose.Types.ObjectId(),
    },
    { upsert: true, new: true }
  );
  if (!sa.businessId) { sa.businessId = sa._id; await sa.save(); }
  console.log(`Super admin ready: ${SUPER_ADMIN.email} / ${SUPER_ADMIN.password}`);

  // Clients
  for (const c of CLIENTS) {
    const exists = await User.findOne({ email: c.email });
    if (exists) { console.log(`Skip (exists): ${c.email}`); continue; }
    const hash = await bcrypt.hash(c.password, 10);
    const bizId = new mongoose.Types.ObjectId();
    await User.create({
      name: c.name, email: c.email, passwordHash: hash,
      businessName: c.businessName, address: c.address || "",
      role: "admin", businessId: bizId,
    });
    console.log(`Client created: ${c.email} / ${c.password} — ${c.businessName}`);
  }

  await mongoose.disconnect();
  console.log("Done!");
})();
