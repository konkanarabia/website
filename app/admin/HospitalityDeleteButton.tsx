"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteHospitality } from "@/app/actions/hospitality";
import { toast } from "sonner";
import { useTranslate } from "@/hooks/use-translated-string";

export default function HospitalityDeleteButton({ id }: { id: number }) {
  const tr = useTranslate();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(tr("Are you sure you want to delete this hospitality?"))) return;
    
    setIsDeleting(true);
    const result = await deleteHospitality(id);
    
    if (result.success) {
      toast(tr("Hospitality deleted successfully"));
    } else {
      toast(tr("Failed to delete hospitality"), { description: result.error });
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className={`p-2 rounded-lg transition-colors ${
        isDeleting 
          ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
          : "bg-red-100 text-red-600 hover:bg-red-200"
      }`}
      title={tr("Delete hospitality")}
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
