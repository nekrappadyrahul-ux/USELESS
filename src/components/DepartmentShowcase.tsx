import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Cpu,
  Fan,
  Lamp,
  Shirt,
  Smartphone,
  Utensils,
} from 'lucide-react';
import { DEPARTMENTS, Department } from '../data/departments';

interface DepartmentShowcaseProps {
  selectedDepartmentId?: string;
  onSelectDepartment: (departmentId: string) => void;
}

function getDeptIcon(motif: Department['visualMotif']) {
  const props = { className: 'h-4 w-4 text-[#C5FF00]' };
  switch (motif) {
    case 'turbine':
      return <Fan {...props} />;
    case 'monolith':
      return <Shirt {...props} />;
    case 'frame':
      return <Lamp {...props} />;
    case 'vessel':
      return <Utensils {...props} />;
    case 'prism':
      return <Smartphone {...props} />;
    case 'circuit':
    default:
      return <Cpu {...props} />;
  }
}

export const DepartmentShowcase: React.FC<DepartmentShowcaseProps> = ({
  selectedDepartmentId,
  onSelectDepartment,
}) => {
  return (
    <div className="mb-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C5FF00]">
            CURATED DIVISIONS
          </span>
          <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            SHOP BY DEPARTMENT
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {DEPARTMENTS.map((dept, index) => {
          const isSelected = selectedDepartmentId === dept.id;
          return (
            <motion.button
              key={dept.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2) }}
              onClick={() => onSelectDepartment(dept.id)}
              className={`useless-glass useless-glass-hover group relative flex flex-col justify-between gap-3 rounded-2xl p-4 text-left cursor-pointer hover:-translate-y-1 ${
                isSelected ? '!border-[#C5FF00] bg-[#161616]/90' : ''
              }`}
              style={{
                borderRadius: '20px 14px 22px 16px',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C5FF00]/35 bg-[#050505]/85 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  {getDeptIcon(dept.visualMotif)}
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C5FF00]" />
              </div>

              <span className="font-display text-sm font-semibold leading-tight text-white transition-colors group-hover:text-[#C5FF00]">
                {dept.name}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
