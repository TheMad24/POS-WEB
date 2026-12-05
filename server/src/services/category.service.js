import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { AppError } from "../utils/AppError.js";

const notFound = () => new AppError(404, "NOT_FOUND", "Category not found");

async function assertValidParent(parentId, selfId) {
  if (selfId && String(parentId) === String(selfId)) {
    throw new AppError(400, "INVALID_PARENT", "A category cannot be its own parent");
  }
  const parent = await Category.findOne({ _id: parentId, active: true });
  if (!parent) throw new AppError(400, "INVALID_PARENT", "Parent category not found");
}

export const list = (includeInactive) =>
  Category.find(includeInactive ? {} : { active: true })
    .collation({ locale: "en", strength: 2 })
    .sort({ name: 1 });

export async function create(data) {
  if (data.parent) await assertValidParent(data.parent);
  return Category.create(data);
}

export async function update(id, data) {
  if (data.parent) await assertValidParent(data.parent, id);
  const category = await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!category) throw notFound();
  return category;
}

export async function deactivate(id) {
  const category = await Category.findById(id);
  if (!category) throw notFound();

  if (await Product.exists({ category: id, active: true })) {
    throw new AppError(409, "CATEGORY_IN_USE", "Move or deactivate its products first");
  }
  if (await Category.exists({ parent: id, active: true })) {
    throw new AppError(409, "CATEGORY_HAS_CHILDREN", "Deactivate its sub-categories first");
  }

  category.active = false;
  await category.save();
  return category;
}