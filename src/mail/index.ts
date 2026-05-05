import fs from "fs";
import path from "path";
import Handlebars from "handlebars";

export function renderEmailTemplate(
  templateName: string,
  data: Record<string, any>
) {
  const filePath = path.join(__dirname, "templates", `${templateName}.hbs`);

  const source = fs.readFileSync(filePath, "utf8");
  const template = Handlebars.compile(source);

  return template(data);
}
// region chưa dùng
