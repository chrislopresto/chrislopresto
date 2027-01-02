import type { Meta, StoryObj } from '@storybook/react-vite';
import notebook from '../../images/good-things/mosaic/lochby-pocket-notebook.webp';
import raspberryPi from '../../images/good-things/mosaic/raspberry-pi-5.webp';
import wiimAmp from '../../images/good-things/mosaic/wiim-amp.webp';
import { Gallery } from './gallery';

const meta: Meta<typeof Gallery> = {
  title: 'Patterns & Music/Gallery',
  id: 'components-gallery',
  component: Gallery,
  tags: ['autodocs'],
  args: {
    label: 'Good Things',
    photos: [
      { src: notebook, caption: 'Notebook', alt: 'Lochby pocket notebook', width: 400, height: 400 },
      { src: raspberryPi, caption: 'Raspberry Pi', alt: 'Raspberry Pi 5 board', width: 400, height: 400 },
      { src: wiimAmp, caption: 'WiiM Amp', alt: 'WiiM streaming amplifier', width: 400, height: 400 },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof Gallery>;

export const Default: Story = {};
