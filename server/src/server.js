import 'dotenv/config'
import app from './app/app.js'
import connectDb from './config/db.js';


await connectDb()

const port = process.env.PORT

app.listen(port,()=>{

    console.log(`Server is running on port ${port}`);  

})