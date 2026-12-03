
import "dotenv/config";
import app from "./app";
import { createPastesTable, testDatabaseConnection } from "./config/database";

const PORT = process.env.PORT || 3000;

async function startServer() {
  try{
    await testDatabaseConnection();
    await createPastesTable();

    app.listen(PORT, () =>{
      console.log(`Server is running on port ${PORT}`);
    });
  }catch (error){
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
