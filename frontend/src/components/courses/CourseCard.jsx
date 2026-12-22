import { Link } from 'react-router-dom';
import { ArrowRight, Users, ClipboardList, Layers } from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';

export function CourseCard({
  course,
  to,
  role = 'student',
  professorName,
  stats,
}) {
  const isProf = role === 'admin' || role === 'professor';

  return (
    <Link
      to={to}
      className="group flex flex-col rounded-xl border border-[#E5E7EB] bg-white p-5 transition-all duration-150 hover:border-[#3730A3]/40 hover:shadow-sm dark:border-[#1E293B] dark:bg-[#0F172A] dark:hover:border-[#6366F1]/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isProf ? 'professor' : 'neutral'}>
            {course.code}
          </Badge>
          {course.semester && (
            <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              {course.semester}
            </span>
          )}
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3730A3] dark:group-hover:text-[#A5B4FC]" />
      </div>

      <h3 className="mt-3 text-base font-semibold tracking-tight text-[#172033] group-hover:text-[#3730A3] dark:text-[#F8FAFC] dark:group-hover:text-[#A5B4FC]">
        {course.name}
      </h3>
      <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
        {course.description}
      </p>

      {!isProf && professorName && (
        <p className="mt-2.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
          Instructor: <span className="font-medium">{professorName}</span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F1F5F9] pt-3.5 text-xs text-[#64748B] dark:border-[#1E293B] dark:text-[#94A3B8]">
        {isProf ? (
          <>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <ClipboardList className="h-3.5 w-3.5" />
              {stats.assignmentCount} assignment{stats.assignmentCount === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Users className="h-3.5 w-3.5" />
              {stats.studentCount} students
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Layers className="h-3.5 w-3.5" />
              {stats.groupCount} group{stats.groupCount === 1 ? '' : 's'}
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <ClipboardList className="h-3.5 w-3.5" />
              {stats.total} assignment{stats.total === 1 ? '' : 's'}
            </span>
            {stats.overdue > 0 && (
              <span className="font-medium text-[#DC2626] dark:text-[#F87171]">
                {stats.overdue} overdue
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              {stats.group ? stats.group.name : 'No group yet'}
            </span>
          </>
        )}
      </div>

      <div className="mt-3">
        <ProgressBar
          value={isProf ? stats.totalSubmissions : stats.submitted}
          max={isProf ? stats.totalExpected : stats.total}
          size="sm"
          sublabel={
            isProf
              ? `${stats.completionRate}% overall completion`
              : `${stats.submitted}/${stats.total} submitted (${stats.completionRate}%)`
          }
          tone={
            (isProf
              ? stats.totalExpected > 0 &&
                stats.totalSubmissions === stats.totalExpected
              : stats.total > 0 && stats.submitted === stats.total)
              ? 'success'
              : 'primary'
          }
        />
      </div>
    </Link>
  );
}
