import React from 'react';
import dynamic from 'next/dynamic';

const IconMagnifyingGlass = dynamic(
  () => import('@/components/icons/IconMagnifyingGlass'),
);
const IconPlus = dynamic(() => import('@/components/icons/IconPlus'));
const IconFileArrowDown = dynamic(
  () => import('@/components/icons/IconFileArrowDown'),
);
const IconCaretLeft = dynamic(() => import('@/components/icons/IconCaretLeft'));
const IconCaretRight = dynamic(
  () => import('@/components/icons/IconCaretRight'),
);
const IconPencilSimpleLine = dynamic(
  () => import('@/components/icons/IconPencilSimpleLine'),
);
const IconTrashSimple = dynamic(
  () => import('@/components/icons/IconTrashSimple'),
);
const IconDotsThreeVertical = dynamic(
  () => import('@/components/icons/IconDotsThreeVertical'),
);
const IconCopy = dynamic(() => import('@/components/icons/IconCopy'));
const IconPause = dynamic(() => import('@/components/icons/IconPause'));
export default function IconGallery(): React.ReactElement {
  return (
    <div
      className="grid gap-4"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))' }}
    >
      <div className="flex flex-col items-center justify-center">
        <IconMagnifyingGlass />
        <span>IconMagnifyingGlass</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconPlus />
        <span>IconPlus</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconFileArrowDown />
        <span>IconFileArrowDown</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconCaretLeft />
        <span>IconCaretLeft</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconCaretRight />
        <span>IconCaretRight</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconPencilSimpleLine />
        <span>IconPencilSimpleLine</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconTrashSimple />
        <span>IconTrashSimple</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconDotsThreeVertical />
        <span>IconDotsThreeVertical</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconCopy />
        <span>IconCopy</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <IconPause />
        <span>IconPause</span>
      </div>
    </div>
  );
}
