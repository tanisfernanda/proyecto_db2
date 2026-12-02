require("dotenv").config();
const mongoose = require("mongoose")

//1.Configuracion de la conexion a MongoDB (Local en Compass)
// en desarrolllo local (MongpDB Compass) usa 127.0.0.1:27017
//en produccion (mongo atlas/render)toma la variable de entorno MONGO_URI del .env

const MONGO_URI = process.env.MONGO_URI ||
 "mongodb://127.0.0.1:27017/tienda_nosql";

 mongoose
 .connect(MONGO_URI)
 .then(() => {
    const modo=process.env.MONGO_URI?"MongoDb Atlas":"MongoDb Local";
   console.log(`Conexion exitosa con la Bd de NoSQL:${modo}`);
 })
    .catch((error) => {
        console.log("Error al conectar con MongoDB:", error.message);
});


//2.Definir al esquema y modelo NoSQL (Coleccion:"resenas")

const resenasSchema=new mongoose.Schema({
    producto:{
        type:String,
        required:true,
        trim:true
    },
    cliente:{
        type:String,
        required:true,
        trim:true
    },
    calificacion:{
        type:Number,
        required:true,
        min:1,
        max:5
    },
    comentario:{
    type:String,
    required:true,
    trim:true
    },
    etiquetas:{
        type:[String],
        default:[],
    },
    detalles:{
        pros:{type:String, default:"",trim:true},
        contras:{type:String, default:"",trim:true}
    },
    fecha:{
        type:Date,
        default:Date.now
    }
});

//creamos el modelo "resenas" que apuntara a la coleccion "resenas" en mongoDB
const Resena =mongoose.model("resena",resenasSchema,"resena");

module.exports=Resena;

