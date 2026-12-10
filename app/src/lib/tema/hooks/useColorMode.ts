import { useContext } from 'react';
import { ColorModeContext } from '../colorModeContext';

const useColorMode = () => useContext(ColorModeContext);

export { useColorMode };
