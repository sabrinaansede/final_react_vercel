import mongoose from 'mongoose';

const { Schema } = mongoose;

const postSchema = new Schema({
  author: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'Usuario', default: null, index: true },
  category: { type: String },
  text: { type: String },
  imageUrl: { type: String },
  createdAt: { type: Date, default: Date.now },
  likes: { type: Number, default: 0 },
  commentsCount: { type: Number, default: 0 },
  likedBy: [{ type: String }], // Array de nombres de usuarios que dieron like
  savedBy: [{ type: String }], // Array de nombres de usuarios que guardaron el post
  tags: [{ type: String }], // Etiquetas temáticas opcionales
  postType: { type: String, enum: ['experiencia', 'pregunta', 'recomendacion', 'recurso', null], default: null }, // Tipo de publicación opcional
});

const Post = mongoose.model('Post', postSchema);
export default Post;
