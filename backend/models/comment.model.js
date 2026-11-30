import mongoose from 'mongoose';

const { Schema } = mongoose;

const commentSchema = new Schema({
  post: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
  author: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'Usuario', default: null, index: true },
  text: { type: String, required: true },
  parentComment: { type: Schema.Types.ObjectId, ref: 'Comment', default: null }, // Para respuestas a comentarios
  isUseful: { type: Boolean, default: false }, // Para marcar como útil en preguntas
  usefulMarkedBy: [{ type: String }], // Quiénes marcaron como útil
  createdAt: { type: Date, default: Date.now },
});

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
