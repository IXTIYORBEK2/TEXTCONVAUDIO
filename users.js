import fs from "fs";

const FILE = "./premium.json";

let premiumUsers = new Set();

if (fs.existsSync(FILE)) {
  premiumUsers = new Set(JSON.parse(fs.readFileSync(FILE)));
}

function save() {
  fs.writeFileSync(FILE, JSON.stringify([...premiumUsers]));
}

export function addPremium(id) {
  premiumUsers.add(id);
  save();
}

export function removePremium(id) {
  premiumUsers.delete(id);
  save();
}

export function isPremium(id) {
  return premiumUsers.has(id);
}
