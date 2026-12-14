import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';

// Hooks tipados da store: use estes no lugar de useDispatch e useSelector puros
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
