import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { FiClock, FiAlertCircle } from 'react-icons/fi';

const TaskCard = ({ task }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow relative"
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-gray-800 dark:text-gray-100 line-clamp-2">{task.title}</h4>
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{task.description}</p>
      
      <div className="flex items-center justify-between mt-auto">
        <div className="flex space-x-2 items-center">
          <span className={`text-xs font-medium px-2 py-1 rounded ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
          {task.dueDate && (
             <span className={`flex items-center text-xs ${isOverdue ? 'text-red-500 font-bold' : 'text-gray-500 dark:text-gray-400'}`}>
                {isOverdue ? <FiAlertCircle className="mr-1" /> : <FiClock className="mr-1" />}
                {format(new Date(task.dueDate), 'MMM d')}
             </span>
          )}
        </div>
        {task.assignedTo && (
          <img 
            src={task.assignedTo.avatar} 
            alt={task.assignedTo.name} 
            className="w-6 h-6 rounded-full border border-gray-300 dark:border-gray-600"
            title={`Assigned to: ${task.assignedTo.name}`}
          />
        )}
      </div>
    </div>
  );
};

export default TaskCard;
