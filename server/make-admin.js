import db from "./db.js";

const username = process.argv[2];
const { changes } = db
  .prepare("UPDATE users SET role = 'admin' WHERE username = ?")
  .run(username ?? "");
console.log(
  changes ? `${username} теперь администратор` : "Пользователь не найден",
);
