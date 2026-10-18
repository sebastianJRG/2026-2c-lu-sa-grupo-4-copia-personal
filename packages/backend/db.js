import mongoose from "mongoose";

mongoose.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
        delete ret._id;
        return ret;
    },
});

export async function conectarDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Conectado a MongoDB");
}
