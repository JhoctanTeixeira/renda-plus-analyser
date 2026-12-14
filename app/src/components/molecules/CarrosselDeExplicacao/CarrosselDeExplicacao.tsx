import { Carousel, Flex, IconButton, Stack, Text } from '@chakra-ui/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import type { CarrosselDeExplicacaoProps } from './types/CarrosselDeExplicacao.types';

// Explicação em passos, como um guia: um passo por vez, com setas, indicadores e a contagem do passo atual
const CarrosselDeExplicacao = ({ passos }: CarrosselDeExplicacaoProps) => {
  const [pagina, setPagina] = useState(0);
  const grupoRef = useRef<HTMLDivElement>(null);
  const total = passos.length;

  // Cada passo tem a própria altura; o grupo acompanha o passo atual, em vez de ficar na altura do mais alto
  useLayoutEffect(() => {
    const ajustarAltura = () => {
      const grupo = grupoRef.current;
      if (!grupo) return;
      grupo.style.height = '';
      const passoAtual = grupo.querySelectorAll<HTMLElement>('[data-part="item"]')[pagina];
      if (passoAtual) grupo.style.height = `${passoAtual.offsetHeight}px`;
    };
    ajustarAltura();
    window.addEventListener('resize', ajustarAltura);
    return () => window.removeEventListener('resize', ajustarAltura);
  }, [pagina, total]);

  return (
    <Carousel.Root slideCount={total} page={pagina} onPageChange={({ page }) => setPagina(page)} w="full">
      <Carousel.ItemGroup ref={grupoRef} alignItems="start" overflowY="hidden">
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
