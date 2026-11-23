import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
    {
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User'},
        action: { type: String, required: true },
        targetType: { type: String},
        targetId: { type: mongoose.Schema.Types.ObjectId },
        meta: { type: mongoose.Schema.Types.Mixed },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
)

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);