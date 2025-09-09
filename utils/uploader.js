const path = require("path")
const multer = require("multer")

module.exports = multer.diskStorage({
    destination: (req , file , cb) => {
        cb(null , path.join(__dirname , ".." , "public" , "courses" , "covers"))
    },
    filename: (req , file , cb) => {
        const name = Date.now() + String(Math.round(Math.random() * 9999))
        const ext = path.extname(file.originalname)
        cb(null , `${name}${ext}`)
    }
})