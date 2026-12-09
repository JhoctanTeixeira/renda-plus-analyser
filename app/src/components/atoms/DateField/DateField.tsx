import { DatePicker, Portal } from '@chakra-ui/react';
import { parseDate } from '@internationalized/date';
import { LuCalendar } from 'react-icons/lu';

type DateFieldProps = {
  valor: string; // yyyy-mm-dd, ou vazio
  onMudar: (valor: string) => void;
  nomeAcessivel: string;
  largura?: string;
};

const FORMATO_ISO = /^\d{4}-\d{2}-\d{2}$/;

// Data com calendário do Chakra; guarda o valor como yyyy-mm-dd, como o resto do site
const DateField = ({ valor, onMudar, nomeAcessivel, largura }: DateFieldProps) => (
  <DatePicker.Root
    locale="pt-BR"
    size="sm"
    width={largura}
    value={FORMATO_ISO.test(valor) ? [parseDate(valor)] : []}
    onValueChange={(d) => onMudar(d.value[0] ? d.value[0].toString() : '')}
  >
    <DatePicker.Control>
      <DatePicker.Input aria-label={nomeAcessivel} bg="pastelGreen.subtle" borderColor="pastelGreen.solid" />
      <DatePicker.IndicatorGroup>
        <DatePicker.Trigger aria-label={`Abrir calendário: ${nomeAcessivel}`}>
          <LuCalendar />
        </DatePicker.Trigger>
      </DatePicker.IndicatorGroup>
    </DatePicker.Control>
    <Portal>
      <DatePicker.Positioner>
        <DatePicker.Content>
          <DatePicker.View view="day">
            <DatePicker.ViewControl>
              <DatePicker.PrevTrigger />
              <DatePicker.RangeText />
              <DatePicker.NextTrigger />
            </DatePicker.ViewControl>
            <DatePicker.DayTable />
          </DatePicker.View>
        </DatePicker.Content>
      </DatePicker.Positioner>
    </Portal>
  </DatePicker.Root>
);

export { DateField };
export type { DateFieldProps };
