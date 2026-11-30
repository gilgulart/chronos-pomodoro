import { useEffect, useReducer } from 'react';
import { TaskContext } from './TaskContext';
import { initialTaskState } from './initialTaskState';
import { taskReducer } from './taskReducer';
import { TimerWorkerManager } from '../../workers/timerWorkerManager';

type TaskContextProviderProps = {
  children: React.ReactNode;
};

export function TaskContextProvider({ children }: TaskContextProviderProps) {
  const [state, dispatch] = useReducer(taskReducer,initialTaskState);

  const worker = TimerWorkerManager.getInstance();

  worker.onmessage(e => {
    const countDownSeconds = e.data; 
    console.log(countDownSeconds);

    if (countDownSeconds <= 0) {
      console.log('WORKER COMPLETED');
      worker.terminate()
    }
  })

  useEffect(() => {
    if (!state.activeTask){
      console.log('worker terminado por falta de active task');
      worker.terminate()
    }

    worker.postMessage(state)

  }, [worker, state]);
 

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}
