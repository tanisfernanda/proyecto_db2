require("dotenv").config()
const express = require("express");
const cors = require("cors");
const conexion = require("./db"); // Importamos la conexión creada en db.js
const Resena=require("./mongo"); // Importamos la conexión creada en resena.js
const { subirImagenCloudinary } = require("./cloudinary");// servicio de subida de imagenes a cloudinary

const app = express();

// Middlewares globales
app.use(cors()); // Permitir peticiones desde el frontend


// aplicamos limite a 10MB para el envío de imágenes en Base64 en Cloudinary
app.use(express.json({ limit: "10mb" })); // Habilitar la lectura de datos en formato JSON en el cuerpo (req.body)


// Verificar al iniciar que la tabla 'producto' en MySQL tenga la columna imagen_url
conexion.query("SHOW COLUMNS FROM producto LIKE 'imagen_url'",
    (err, resultados) => {
        if (!err && Array.isArray(resultados) && resultados.length === 0) {
            conexion.query(
                "ALTER TABLE producto ADD COLUMN imagen_url VARCHAR(500) DEFAULT NULL",
                (errAlter) => {
                    if (!errAlter) {
                        console.log("Columna 'imagen_url' verificada/agregada en la tabla 'producto'")
                    }
                }
            );
        }
    }
);

// Ruta de prueba
app.get("/", (req, res) => {
    res.send("Servidor funcionando correctamente");
});

// 1. Obtener todos los productos (READ)
app.get("/productos", (req, res) => {
    const sql = "SELECT * FROM producto";

    conexion.query(sql, (error, resultados) => {
        if (error) {
            console.error("Error al consultar:", error);
            return res.status(500).json({ mensaje: "Error al consultar los productos" });
        }
        // Retornamos el array de productos como JSON al cliente
        res.json(resultados);
    });
});

// 2. Crear un nuevo producto (CREATE)
app.post("/productos", async (req, res) => {
    try {
        const { nombre, precio, stock, imagenBase64, imagen_url } = req.body;
        let urlImagenFinal = imagen_url || null;


        // Si el usuario seleccionó un archivo de imagen, lasubimos a Cloudinary
        if (imagenBase64) {
            urlImagenFinal = await subirImagenCloudinary(imagenBase64);
        }
        // Consulta parametrizada con '?' para prevenir inyección SQL
        const sql = "INSERT INTO producto (nombre, precio, stock, imagen_url) VALUES (?, ?, ?, ?)";
        const valores = [nombre, precio, stock, urlImagenFinal];

        conexion.query(sql, valores, (error, resultado) => {
            if (error) {
                console.error("Error al insertar:", error);
                return res.status(500).json({ mensaje: "Error al crear el producto" });
            }

            res.status(201).json({
                mensaje: "Producto creado correctamente",
                id: resultado.insertId,
            });
        });
    } catch (error) {
        console.error("Error al subir imagen o crear producto", error.message);
        res.status(500).json({
            mensaje: error.message || "Error al subir la imágen a Cloudinary",
        });
    }
});

// 3. Actualizar un producto existente (UPDATE)
app.put("/productos/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { nombre, precio, stock, imagenBase64, imagen_url } = req.body;
        let urlImagenFinal = imagen_url || null;

        // Si el usuario escogió una nueva imágen al editar la subimos a cloudinary
        if (imagenBase64) {
            urlImagenFinal = await subirImagenCloudinary(imagenBase64)
        }

        const sql = "UPDATE producto SET nombre = ?, precio = ?, stock = ?, imagen_url = COALESCE(?, imagen_url) WHERE id = ?";
        const valores = [nombre, precio, stock, urlImagenFinal, id];

        conexion.query(sql, valores, (error, resultado) => {
            if (error) {
                console.error("Error al actualizar:", error);
                return res.status(500).json({ mensaje: "Error al actualizar el producto" });
            }
            res.json({
                mensaje: "Producto actualizado correctamente",
                imagen_url: urlImagenFinal
            }
            );
        });
    } catch (error) {
        console.error("Error al actualiza producto o imagen", error.message);
        res.status(500).json({
            mensaje: error.message || "Error al actualizar la imagen en Cloudinary"
        })
    }
});

// 4. Eliminar un producto (DELETE)
app.delete("/productos/:id", (req, res) => {
    const id = req.params.id;
    const sql = "DELETE FROM producto WHERE id = ?";

    conexion.query(sql, [id], (error, resultado) => {
        if (error) {
            console.error("Error al eliminar:", error);
            return res.status(500).json({ mensaje: "Error al eliminar el producto" });
        }
        res.json({ mensaje: "Producto eliminado correctamente" });
    });
});


//====================================================================================================================


// 1. Obtener todos los mensajes (READ)
app.get("/contactos", (req, res) => {
    const sql = "SELECT * FROM contactos";

    conexion.query(sql, (error, resultados) => {
        if (error) {
            console.error("Error al consultar mensajes:", error);
            return res.status(500).json({ mensaje: "Error al consultar los mensajes" });
        }
        res.json(resultados);
    });
});

// 2. Crear un nuevo mensaje (CREATE)
app.post("/contactos", (req, res) => {
    const { nombre, correo, asunto, mensaje } = req.body;

    const sql = "INSERT INTO contactos (nombre, correo, asunto, mensaje) VALUES (?, ?, ?, ?)";
    const valores = [nombre, correo, asunto, mensaje];

    conexion.query(sql, valores, (error, resultado) => {
        if (error) {
            console.error("Error al insertar mensaje:", error);
            return res.status(500).json({ mensaje: "Error al enviar el mensaje" });
        }

        res.status(201).json({
            mensaje: "Mensaje enviado correctamente",
            id: resultado.insertId,
        });
    });
});

// 3. Eliminar un mensaje (DELETE)
app.delete("/contactos/:id", (req, res) => {
    const id = req.params.id;
    const sql = "DELETE FROM contactos WHERE id = ?";

    conexion.query(sql, [id], (error, resultado) => {
        if (error) {
            console.error("Error al eliminar mensaje:", error);
            return res.status(500).json({ mensaje: "Error al eliminar el mensaje" });
        }
        res.json({ mensaje: "Mensaje eliminado correctamente" });
    });
});

//====================================================================================================================
//rutas de reseña de productos(MONGODB-NoSQL)
//=====================================================================================================================

//4.OBTENER TODAS LAS RESEÑAS (READ)

app.get("/resenas", async (req, res) => {
    try {
        const resenas = await Resena.find().sort({fecha:-1}); // Obtener todas las reseñas de la colección
        res.json(resenas); // Retornar las reseñas como JSON
    }   catch (error) {
        console.error("Error al consultar las reseñas:", error);
        res.status(500).json({ mensaje: "Error al consultar las reseñas" });
    }
});


//5.CREAR UNA NUEVA RESEÑA (CREATE)
app.post("/resenas", async (req, res) => {
    try {
      const { producto, cliente, calificacion, comentario, etiquetas, detalles } = req.body;
      if(!producto || !cliente || !calificacion || !comentario){
        return res.status(400)
        .json({ mensaje:"Producto,cliente,calificacion y comentario son obligatorios" });
      }
      const nuevaResena = new Resena({
        producto,
        cliente,
        calificacion:Number(calificacion),
        comentario,
        etiquetas:{
            pros:detalles?.pros || "",
            contras:detalles?.contras || ""
        }
      });
      const resenaGuardada = await nuevaResena.save();
        res.status(201).json({
            mensaje: "Reseña registrada correctamente",
            id: resenaGuardada._id,
            documento: resenaGuardada
        });
    }  
catch (error) {
        console.error("Error al crear la reseña:", error);
        res.status(500).json({ mensaje: "Error al guardar la reseña" });
    }
});

//6. actualizar una reseña existente (UPDATE)
app.put("/resenas/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { producto, cliente, calificacion, comentario, etiquetas, detalles } = req.body;
        const resenaActualizada=await Resena.findByIdAndUpdate(
            id,
            {
                producto,
                cliente,
                calificacion:Number(calificiacion),
                cometario,
                etiquetas:Array.isArray(etiquetas)? etiquetas:[],
                detalles:{
                    pros:detalles?.pros || "",
                    contras:detalles?.contras ||"",
                }
            }, 
            {new:true, runValidators:true}
        );
        if(!resenaActualizada){
            return res.sendStatus(400).json({mensaje:"Reseña no encontrada"})
        }
        res.json({
            mensaje:"Reseña actualizada correctamente",
            documento:resenaActualizada,
        });
    }catch(error){
        console.error("errror al actualizar reseña:",erorr);
        res.status(500).json({mensaje:"error al actualizar la reseña"})
    }
    });


    //7.eliminar una reseña existente(delete)
    app.delete("/resenas/:id", async (req, res) => {
        try {
            const id = req.params.id;
            const resenaEliminada = await Resena.findByIdAndDelete(id);
            if(!resenaEliminada){
                return res.status(404).json({mensaje:"Reseña no encontrada"});
            }
            res.json({
                mensaje:"Reseña eliminada correctamente",
                documento:resenaEliminada
            });
        } catch (error) {
            console.error("Error al eliminar la reseña:", error);
            res.status(500).json({ mensaje: "Error al eliminar la reseña" });
        }
    });

//====================================================================================================================


// Iniciar servidor en el puerto 3000
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(` Servidor ejecutándose en http://localhost:${PORT}`);
});