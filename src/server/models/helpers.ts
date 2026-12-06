import { InferSchemaType, Model, model, models, Schema} from "mongoose";

export const opts = { 
  timestamps: true,
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      delete ret._id;
      delete ret.passwordHash; 
      return ret;
    },
  },
  toObject: {
    virtuals: true, 
  },
} as const;

export const ref = (name: string) => ({
  type: Schema.Types.ObjectId,
  ref: name,
});

export function registerModel<S extends Schema>(name: string, schema: S) {
  type Doc = InferSchemaType<S>;
  return (models[name] as Model<Doc>) || model<Doc>(name, schema);
}

// Slug
export function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

type SlugTarget = {
  name?: string | null;
  slug?: string | null;
};

export function applyAutoSlug<S extends Schema>(schema: S) {
  schema.pre("validate", function (this: SlugTarget) {
    if (!this.slug && this.name) {
      this.slug = toSlug(this.name);
    }
  });
}