"use client";

import { motion } from "framer-motion";
import { Microscope } from "lucide-react";

interface EngineerNoteCardProps {
  comment: string;
  categoryLabel: string;
}

export function EngineerNoteCard({ comment, categoryLabel }: EngineerNoteCardProps) {
  if (!comment) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="relative overflow-hidden rounded-[24px] border border-sage/25 bg-sage-soft/55 p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage text-cream">
            <Microscope className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-serif text-base font-semibold text-ink">
              Tekstil Mühendisi Yorumu
            </h3>
            <p className="text-[11px] font-medium text-sage">
              {categoryLabel} bağlamına özel değerlendirme
            </p>
          </div>
        </div>
      </div>

      <p className="mt-3.5 text-sm leading-relaxed text-ink">{comment}</p>
    </motion.section>
  );
}
