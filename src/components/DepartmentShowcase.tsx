import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Car,
  Compass,
  Cpu,
  Fan,
  Gamepad2,
  Lamp,
  PawPrint,
  PenTool,
  Shirt,
  Sparkles,
  Trophy,
  Utensils,
} from 'lucide-react';
import { DEPARTMENTS, Department } from '../data/departments';
import { getProductsByDepartment } from '../data/products';

interface DepartmentShowcaseProps {
  selectedDepartmentId?: string;
  onSelectDepartment: (departmentId: string) => void;
}

function getDeptIcon(motif: Department['visualMotif'], color: string) {
  const props = { className: 'h-5 w-5', style: { color } };
  switch (motif) {
    case 'circuit':
      return <Cpu {...props} />;
    case 'turbine':
      return <Fan {...props} />;
    case 'monolith':
      return <Shirt {...props} />;
    case 'frame':
      return <Lamp {...props} />;
    case 'nib':
      return <PenTool {...props} />;
    case 'kinetic':
      return <Trophy {...props} />;
    case 'prism':
      return <Sparkles {...props} />;
    case 'vessel':
      return <Utensils {...props} />;
    case 'axle':
      return <Car {...props} />;
    case 'horizon':
      return <Compass {...props} />;
    case 'orbit':
      return <PawPrint {...props} />;
    case 'polyhedron':
    default:
      return <Gamepad2 {...props} />;
  }
}

export const DepartmentShowcase: React.FC<DepartmentShowcaseProps> = ({
  selectedDepartmentId,
  onSelectDepartment,
}) => {
  return (
    <div className="mb-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5FF00]">
            SHOP BY DEPARTMENT // 12 SPECIALIZED DIVISIONS
          </span>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            CHOOSE YOUR UNNECESSARY SECTOR
          </h3>
        </div>
        {selectedDepartmentId && selectedDepartmentId !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectDepartment('all')}
            className="border border-[#292929] bg-[#111111] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5FF00] hover:border-[#C5FF00] cursor-pointer"
          >
            SHOW ALL 12 DEPARTMENTS
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
        {DEPARTMENTS.map((dept, index) => {
          const count = getProductsByDepartment(dept.id).length;
          const isSelected = selectedDepartmentId === dept.id;
          return (
            <motion.button
              key={dept.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.24) }}
              onClick={() => onSelectDepartment(dept.id)}
              className={`useless-glass useless-glass-hover group relative flex flex-col justify-between overflow-hidden rounded-sm p-4 text-left cursor-pointer hover:-translate-y-1 ${
                isSelected
                  ? '!border-[#C5FF00] bg-[#161616]/90'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#C5FF00]/30 bg-[#050505]/90 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                      style={{
                        boxShadow: isSelected
                          ? `0 0 18px ${dept.accent}33`
                          : undefined,
                      }}
                    >
                      {getDeptIcon(dept.visualMotif, '#C5FF00')}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                      {dept.code}
                    </span>
                  </div>

                  <ArrowUpRight className="h-4 w-4 text-[#A1A1AA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C5FF00]" />
                </div>

                <h4 className="mt-3.5 font-display text-base font-semibold tracking-tight text-white group-hover:text-[#C5FF00]">
                  {dept.name}
                </h4>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {dept.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#292929]/70 pt-3 font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className="text-[#A1A1AA]">
                  {dept.subcategories.length} Subcategories
                </span>
                <span style={{ color: dept.accent }}>
                  {count} {count === 1 ? 'Product' : 'Products'}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
