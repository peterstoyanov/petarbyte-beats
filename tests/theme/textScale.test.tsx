import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { StartFrame } from '@/features/start/StartFrame';
import { CONTROL_MAX_FONT_SCALE, HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { Button } from '@/ui/Button';

describe('how far text grows with the system text size', () => {
  it('lets headlines and controls grow, but less than words do', () => {
    expect(HEADLINE_MAX_FONT_SCALE).toBeGreaterThan(1);
    expect(CONTROL_MAX_FONT_SCALE).toBeGreaterThan(1);
    expect(CONTROL_MAX_FONT_SCALE).toBeLessThanOrEqual(HEADLINE_MAX_FONT_SCALE);
  });

  it('stops a headline before it breaks words in two', async () => {
    await render(
      <StartFrame headline="Your sounds." lead="Knock, clap.">
        <Text>Below</Text>
      </StartFrame>,
    );
    expect(screen.getByRole('header')).toHaveProp('maxFontSizeMultiplier', HEADLINE_MAX_FONT_SCALE);
    expect(screen.getByText('Knock, clap.')).not.toHaveProp('maxFontSizeMultiplier');
  });

  it('stops a button label before it leaves its button', async () => {
    await render(<Button label="Play" onPress={() => {}} />);
    expect(screen.getByText('Play')).toHaveProp('maxFontSizeMultiplier', CONTROL_MAX_FONT_SCALE);
  });
});
