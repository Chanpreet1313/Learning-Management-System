import path from "path";

export async function getHome(req, res) {

   try {

      res.render(path.join("home","home"));

   } catch (error) {

      console.log(error);

      res.status(500).send("Server Error");
   }
}