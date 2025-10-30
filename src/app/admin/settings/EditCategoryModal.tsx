"use client";

import { useState } from "react";
import { updateCategory } from "./actions";
import { Pencil } from "lucide-react";

export default function EditCategoryModal({
  category,
}: {
  category: { id: string; name: string };
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await updateCategory(category.id, formData);
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="text-blue-600 hover:text-blue-800 transition-colors"
      >
        <Pencil size={18} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-6">ویرایش دسته‌بندی</h3>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="newName"
                defaultValue={category.name}
                className="w-full p-2 border rounded-md mb-6"
                required
              />
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-2 rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  ذخیره تغییرات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
