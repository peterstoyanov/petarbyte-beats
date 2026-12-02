import { describe, expect, it } from '@jest/globals';
import { Text } from 'react-native';

import { ownHeaderItems } from '@/features/songs/headerItems';

describe('ownHeaderItems', () => {
  it("shows a header button without the system's glass capsule around its own frame", () => {
    const button = <Text>Look</Text>;
    expect(ownHeaderItems(button)).toEqual([
      { type: 'custom', element: button, hidesSharedBackground: true },
    ]);
  });
});
