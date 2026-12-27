import type { ComponentType } from 'react';
import type { AnimatedIconProps } from '@/lib/icon-motion';
import { ArrowRightIcon } from '@/components/rubric/icons/arrow-right';
import { ArrowUpRightIcon } from '@/components/rubric/icons/arrow-up-right';
import { BellIcon } from '@/components/rubric/icons/bell';
import { CheckIcon } from '@/components/rubric/icons/check';
import { CheckCheckIcon } from '@/components/rubric/icons/check-check';
import { ChevronDownIcon } from '@/components/rubric/icons/chevron-down';
import { CompassIcon } from '@/components/rubric/icons/compass';
import { CopyIcon } from '@/components/rubric/icons/copy';
import { DownloadIcon } from '@/components/rubric/icons/download';
import { ExternalLinkIcon } from '@/components/rubric/icons/external-link';
import { EyeIcon } from '@/components/rubric/icons/eye';
import { FolderOpenIcon } from '@/components/rubric/icons/folder-open';
import { HeartIcon } from '@/components/rubric/icons/heart';
import { LoaderCircleIcon } from '@/components/rubric/icons/loader-circle';
import { LockIcon } from '@/components/rubric/icons/lock';
import { LockOpenIcon } from '@/components/rubric/icons/lock-open';
import { MailIcon } from '@/components/rubric/icons/mail';
import { PenLineIcon } from '@/components/rubric/icons/pen-line';
import { PlusIcon } from '@/components/rubric/icons/plus';
import { RefreshCwIcon } from '@/components/rubric/icons/refresh-cw';
import { SearchIcon } from '@/components/rubric/icons/search';
import { SendIcon } from '@/components/rubric/icons/send';
import { SettingsIcon } from '@/components/rubric/icons/settings';
import { SlidersHorizontalIcon } from '@/components/rubric/icons/sliders-horizontal';
import { SparklesIcon } from '@/components/rubric/icons/sparkles';
import { StarIcon } from '@/components/rubric/icons/star';
import { SunIcon } from '@/components/rubric/icons/sun';
import { ThumbsUpIcon } from '@/components/rubric/icons/thumbs-up';
import { TrashIcon } from '@/components/rubric/icons/trash';
import { UploadIcon } from '@/components/rubric/icons/upload';
import { Volume2Icon } from '@/components/rubric/icons/volume-2';
import { XIcon } from '@/components/rubric/icons/x';
import arrowRightSource from '@/components/rubric/icons/arrow-right.tsx?raw';
import arrowUpRightSource from '@/components/rubric/icons/arrow-up-right.tsx?raw';
import bellSource from '@/components/rubric/icons/bell.tsx?raw';
import checkSource from '@/components/rubric/icons/check.tsx?raw';
import checkCheckSource from '@/components/rubric/icons/check-check.tsx?raw';
import chevronDownSource from '@/components/rubric/icons/chevron-down.tsx?raw';
import compassSource from '@/components/rubric/icons/compass.tsx?raw';
import copySource from '@/components/rubric/icons/copy.tsx?raw';
import downloadSource from '@/components/rubric/icons/download.tsx?raw';
import externalLinkSource from '@/components/rubric/icons/external-link.tsx?raw';
import eyeSource from '@/components/rubric/icons/eye.tsx?raw';
import folderOpenSource from '@/components/rubric/icons/folder-open.tsx?raw';
import heartSource from '@/components/rubric/icons/heart.tsx?raw';
import loaderCircleSource from '@/components/rubric/icons/loader-circle.tsx?raw';
import lockSource from '@/components/rubric/icons/lock.tsx?raw';
import lockOpenSource from '@/components/rubric/icons/lock-open.tsx?raw';
import mailSource from '@/components/rubric/icons/mail.tsx?raw';
import penLineSource from '@/components/rubric/icons/pen-line.tsx?raw';
import plusSource from '@/components/rubric/icons/plus.tsx?raw';
import refreshCwSource from '@/components/rubric/icons/refresh-cw.tsx?raw';
import searchSource from '@/components/rubric/icons/search.tsx?raw';
import sendSource from '@/components/rubric/icons/send.tsx?raw';
import settingsSource from '@/components/rubric/icons/settings.tsx?raw';
import slidersHorizontalSource from '@/components/rubric/icons/sliders-horizontal.tsx?raw';
import sparklesSource from '@/components/rubric/icons/sparkles.tsx?raw';
import starSource from '@/components/rubric/icons/star.tsx?raw';
import sunSource from '@/components/rubric/icons/sun.tsx?raw';
import thumbsUpSource from '@/components/rubric/icons/thumbs-up.tsx?raw';
import trashSource from '@/components/rubric/icons/trash.tsx?raw';
import uploadSource from '@/components/rubric/icons/upload.tsx?raw';
import volume2Source from '@/components/rubric/icons/volume-2.tsx?raw';
import xSource from '@/components/rubric/icons/x.tsx?raw';

export interface IconCatalogEntry {
  readonly component: ComponentType<AnimatedIconProps>;
  readonly source: string;
}

export const ICON_CATALOG_ENTRIES: Readonly<Record<string, IconCatalogEntry>> = {
  'arrow-right': { component: ArrowRightIcon, source: arrowRightSource },
  'arrow-up-right': { component: ArrowUpRightIcon, source: arrowUpRightSource },
  bell: { component: BellIcon, source: bellSource },
  check: { component: CheckIcon, source: checkSource },
  'check-check': { component: CheckCheckIcon, source: checkCheckSource },
  'chevron-down': { component: ChevronDownIcon, source: chevronDownSource },
  compass: { component: CompassIcon, source: compassSource },
  copy: { component: CopyIcon, source: copySource },
  download: { component: DownloadIcon, source: downloadSource },
  'external-link': { component: ExternalLinkIcon, source: externalLinkSource },
  eye: { component: EyeIcon, source: eyeSource },
  'folder-open': { component: FolderOpenIcon, source: folderOpenSource },
  heart: { component: HeartIcon, source: heartSource },
  'loader-circle': { component: LoaderCircleIcon, source: loaderCircleSource },
  lock: { component: LockIcon, source: lockSource },
  'lock-open': { component: LockOpenIcon, source: lockOpenSource },
  mail: { component: MailIcon, source: mailSource },
  'pen-line': { component: PenLineIcon, source: penLineSource },
  plus: { component: PlusIcon, source: plusSource },
  'refresh-cw': { component: RefreshCwIcon, source: refreshCwSource },
  search: { component: SearchIcon, source: searchSource },
  send: { component: SendIcon, source: sendSource },
  settings: { component: SettingsIcon, source: settingsSource },
  'sliders-horizontal': { component: SlidersHorizontalIcon, source: slidersHorizontalSource },
  sparkles: { component: SparklesIcon, source: sparklesSource },
  star: { component: StarIcon, source: starSource },
  sun: { component: SunIcon, source: sunSource },
  'thumbs-up': { component: ThumbsUpIcon, source: thumbsUpSource },
  trash: { component: TrashIcon, source: trashSource },
  upload: { component: UploadIcon, source: uploadSource },
  'volume-2': { component: Volume2Icon, source: volume2Source },
  x: { component: XIcon, source: xSource },
};
