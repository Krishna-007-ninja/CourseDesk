import { useState, useMemo } from 'react';
import { Crown, Users, Plus, UserPlus, LogOut } from 'lucide-react';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { validateGroupForm } from '../../utils/validation';
import { getStudentGroupInCourse } from '../../utils/calculations';

export function CourseGroupsPanel({
  course,
  groups,
  users,
  currentUser,
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup,
  initialCreateOpen = false,
  onCreateModalClose,
}) {
  const isStudent = currentUser?.role === 'student';
  const [createOpen, setCreateOpen] = useState(initialCreateOpen);
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState(null);
  const [leaveTarget, setLeaveTarget] = useState(null);

  const userMap = useMemo(() => {
    const map = {};
    for (const u of users) map[u.id] = u;
    return map;
  }, [users]);

  const courseGroups = useMemo(
    () => groups.filter((g) => g.courseId === course.id),
    [groups, course.id]
  );

  const myGroup = useMemo(
    () =>
      isStudent
        ? getStudentGroupInCourse(groups, course.id, currentUser.id)
        : null,
    [isStudent, groups, course.id, currentUser?.id]
  );

  const openCreateModal = () => {
    setGroupName('');
    setError(null);
    setCreateOpen(true);
  };

  const closeCreateModal = () => {
    setCreateOpen(false);
    setError(null);
    onCreateModalClose?.();
  };

  const handleCreateSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateGroupForm({ name: groupName });
    if (validationErrors.name) {
      setError(validationErrors.name);
      return;
    }

    const result = onCreateGroup(course.id, groupName);
    if (!result?.ok) {
      setError(result?.error || 'Could not create group.');
      return;
    }
    closeCreateModal();
  };

  const handleJoin = (groupId) => {
    const result = onJoinGroup(groupId);
    if (!result?.ok && result?.error) {
      setError(result.error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#172033] dark:text-[#F8FAFC]">
            Course Groups ({courseGroups.length})
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            {isStudent
              ? myGroup
                ? `You are in "${myGroup.name}"${myGroup.leaderId === currentUser.id ? ' as the Group Leader' : ''}. Students can belong to one group per course.`
                : 'Create a new group (you automatically become the leader) or join an existing group below.'
              : 'All student groups formed inside this course.'}
          </p>
        </div>

        {isStudent && !myGroup && (
          <Button variant="primary" size="sm" onClick={openCreateModal} className="self-start sm:self-auto">
            <Plus className="h-3.5 w-3.5" />
            <span>Create Group</span>
          </Button>
        )}
      </div>

      {error && !createOpen && (
        <div
          role="alert"
          className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]"
        >
          {error}
        </div>
      )}

      {courseGroups.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No groups formed yet"
          description={
            isStudent
              ? 'Be the first to create a group in this course. You will automatically become the group leader.'
              : 'Students have not created any groups in this course yet.'
          }
          action={
            isStudent && !myGroup ? (
              <Button variant="primary" size="sm" onClick={openCreateModal}>
                <Plus className="h-3.5 w-3.5" />
                <span>Create Group</span>
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {courseGroups.map((group) => {
            const isMember = isStudent && group.memberIds.includes(currentUser.id);
            const isLeader = isStudent && group.leaderId === currentUser.id;
            const leader = userMap[group.leaderId];

            return (
              <article
                key={group.id}
                className={`flex flex-col rounded-xl border bg-white p-4 transition-colors dark:bg-[#0F172A] ${
                  isMember
                    ? 'border-[#3730A3]/50 ring-1 ring-[#3730A3]/10 dark:border-[#6366F1]/50'
                    : 'border-[#E5E7EB] dark:border-[#1E293B]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
                        {group.name}
                      </h4>
                      {isMember && (
                        <Badge variant="professor">
                          {isLeader ? 'Your Group · Leader' : 'Your Group'}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {group.memberIds.length} member{group.memberIds.length === 1 ? '' : 's'}
                      {leader ? ` · Led by ${leader.name}` : ''}
                    </p>
                  </div>

                  {isStudent && !myGroup && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleJoin(group.id)}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Join</span>
                    </Button>
                  )}

                  {isStudent && isMember && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setLeaveTarget(group)}
                      className="text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#450A0A]/40 dark:hover:text-[#F87171]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Leave</span>
                    </Button>
                  )}
                </div>

                {/* Members list */}
                <ul className="mt-3.5 divide-y divide-[#F1F5F9] rounded-lg border border-[#F1F5F9] bg-[#F8FAFC]/60 dark:divide-[#1E293B] dark:border-[#1E293B] dark:bg-[#0B1120]/60">
                  {group.memberIds.map((memberId) => {
                    const member = userMap[memberId];
                    if (!member) return null;
                    const memberIsLeader = memberId === group.leaderId;
                    return (
                      <li
                        key={memberId}
                        className="flex items-center justify-between gap-2 px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar name={member.name} role="student" size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
                              {member.name}
                              {isStudent && memberId === currentUser.id && (
                                <span className="ml-1 text-[11px] font-normal text-[#64748B]">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              {member.email}
                            </p>
                          </div>
                        </div>
                        {memberIsLeader && (
                          <Badge variant="leader">
                            <Crown className="h-3 w-3" />
                            <span>Leader</span>
                          </Badge>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      <Modal
        isOpen={createOpen}
        onClose={closeCreateModal}
        title="Create a Course Group"
        description={`Create a team for ${course.code}: ${course.name}. You will automatically be assigned as the group leader.`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={closeCreateModal}>
              Cancel
            </Button>
            <Button type="submit" form="create-group-form" variant="primary">
              Create Group
            </Button>
          </>
        }
      >
        <form id="create-group-form" onSubmit={handleCreateSubmit} noValidate>
          <label
            htmlFor="group-name"
            className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
          >
            Group Name <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="group-name"
            type="text"
            autoFocus
            value={groupName}
            onChange={(e) => {
              setGroupName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., Team Horizon"
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#172033] placeholder-[#94A3B8] focus:border-[#3730A3] focus:outline-none dark:bg-[#0B1120] dark:text-[#F1F5F9] ${
              error
                ? 'border-[#DC2626] dark:border-[#EF4444]'
                : 'border-[#E5E7EB] dark:border-[#334155]'
            }`}
          />
          {error && (
            <p className="mt-1.5 text-xs text-[#DC2626] dark:text-[#F87171]">
              {error}
            </p>
          )}
        </form>
      </Modal>

      {/* Confirm Leave Group */}
      <ConfirmDialog
        isOpen={Boolean(leaveTarget)}
        onClose={() => setLeaveTarget(null)}
        onConfirm={() => {
          if (leaveTarget) {
            const res = onLeaveGroup(leaveTarget.id);
            if (!res?.ok && res?.error) {
              setError(res.error);
            }
          }
        }}
        title="Leave Group"
        message={
          leaveTarget
            ? `Are you sure you want to leave "${leaveTarget.name}"?${
                leaveTarget.leaderId === currentUser?.id && leaveTarget.memberIds.length > 1
                  ? ' Leadership will transfer to the next member.'
                  : leaveTarget.memberIds.length === 1
                    ? ' Because you are the only member, the group will be removed.'
                    : ''
              }`
            : ''
        }
        confirmLabel="Leave Group"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
