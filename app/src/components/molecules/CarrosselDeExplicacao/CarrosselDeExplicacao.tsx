import { Carousel, Flex, IconButton, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import type { CarrosselDeExplicacaoProps } from './types/CarrosselDeExplicacao.types';

// Explicação em passos, como um guia: um passo por vez, com setas, indicadores e a contagem do passo atual
const CarrosselDeExplicacao = ({ passos }: CarrosselDeExplicacaoProps) => {
  const [pagina, setPagina] = useState(0);
  const total = passos.length;

  return (
    <Carousel.Root slideCount={total} page={pagina} onPageChange={({ page }) => setPagina(page)} w="full">
      <Carousel.ItemGroup>
        {passos.map((passo, indice) => (
          <Carousel.Item key={indice} index={indice}>
            <Stack gap={3} w="full">
              <Text fontSize="xs" fontWeight="semibold" color="fg.muted" textTransform="uppercase">
                {`Passo ${indice + 1} de ${total}`}
              </Text>
              {passo}
            </Stack>
          </Carousel.Item>
        ))}
      </Carousel.ItemGroup>

      <Flex justify="space-between" align="center" gap={3} pt={4}>
        <Carousel.PrevTrigger asChild>
          <IconButton variant="outline" size="sm" aria-label="Passo anterior">
            <LuChevronLeft />
          </IconButton>
        </Carousel.PrevTrigger>
        <Carousel.IndicatorGroup>
          {passos.map((_, indice) => (
            <Carousel.Indicator key={indice} index={indice} aria-label={`Ir para o passo ${indice + 1}`} />
          ))}
        </Carousel.IndicatorGroup>
        <Carousel.NextTrigger asChild>
          <IconButton variant="outline" size="sm" aria-label="Próximo passo">
            <LuChevronRight />
          </IconButton>
        </Carousel.NextTrigger>
      </Flex>
    </Carousel.Root>
  );
};

export { CarrosselDeExplicacao };

export type { CarrosselDeExplicacaoProps } from './types/CarrosselDeExplicacao.types';
