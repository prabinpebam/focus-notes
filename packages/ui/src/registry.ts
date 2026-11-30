import { defineRegistry } from "./register.ts";
import { SecureKeyField } from "./compounds/SecureKeyField/SecureKeyField.tsx";
import { Text } from "./primitives/Text/Text.tsx";
import { Heading } from "./primitives/Heading/Heading.tsx";
import { Icon } from "./primitives/Icon/Icon.tsx";
import { Button } from "./primitives/Button/Button.tsx";
import { IconButton } from "./primitives/IconButton/IconButton.tsx";
import { Tooltip } from "./primitives/Tooltip/Tooltip.tsx";
import { SignalDot } from "./primitives/SignalDot/SignalDot.tsx";
import { TriggerButton } from "./primitives/TriggerButton/TriggerButton.tsx";
import { Stack } from "./layouts/Stack/Stack.tsx";
import { Inline } from "./layouts/Inline/Inline.tsx";
import { Surface } from "./layouts/Surface/Surface.tsx";
import { Layer } from "./layouts/Layer/Layer.tsx";
import { Center } from "./layouts/Center/Center.tsx";
import { AppRoot } from "./layouts/AppRoot/AppRoot.tsx";
import { EditorSurface } from "./host/EditorSurface/EditorSurface.tsx";
import { TableControls } from "./host/TableControls/TableControls.tsx";
import { BlockHandle } from "./host/BlockHandle/BlockHandle.tsx";
import { Trigger } from "./compounds/Trigger/Trigger.tsx";
import { Divider } from "./primitives/Divider/Divider.tsx";
import { PopoverPanel } from "./primitives/PopoverPanel/PopoverPanel.tsx";
import { MenuButton } from "./primitives/MenuButton/MenuButton.tsx";
import { ToolbarRow } from "./layouts/ToolbarRow/ToolbarRow.tsx";
import { Toolbar } from "./compounds/Toolbar/Toolbar.tsx";
import { Shortcut } from "./primitives/Shortcut/Shortcut.tsx";
import { SearchField } from "./primitives/SearchField/SearchField.tsx";
import { SegmentedControl } from "./primitives/SegmentedControl/SegmentedControl.tsx";
import { DialogPanel } from "./primitives/DialogPanel/DialogPanel.tsx";
import { Dialog } from "./compounds/Dialog/Dialog.tsx";
import { Spinner } from "./primitives/Spinner/Spinner.tsx";
import { CommitMark } from "./primitives/CommitMark/CommitMark.tsx";
import { EmptyState } from "./primitives/EmptyState/EmptyState.tsx";
import { NotificationRegion } from "./layouts/NotificationRegion/NotificationRegion.tsx";
import { Skeleton } from "./primitives/Skeleton/Skeleton.tsx";
import { LiveRegion } from "./primitives/LiveRegion/LiveRegion.tsx";
import { Toast } from "./primitives/Toast/Toast.tsx";
import { ResultList } from "./primitives/ResultList/ResultList.tsx";
import { Tabs } from "./primitives/Tabs/Tabs.tsx";
import { Field } from "./layouts/Field/Field.tsx";
import { Section } from "./layouts/Section/Section.tsx";
import { Positioner } from "./layouts/Positioner/Positioner.tsx";
import { MorphPanel } from "./primitives/MorphPanel/MorphPanel.tsx";
import { TextField } from "./primitives/TextField/TextField.tsx";
import { PillButton } from "./primitives/PillButton/PillButton.tsx";
import { FileTree } from "./primitives/FileTree/lazy.tsx";
import { Sheet } from "./layouts/Sheet/Sheet.tsx";
import { VersionPane } from "./primitives/VersionPane/VersionPane.tsx";
import { WindowControls } from "./primitives/WindowControls/WindowControls.tsx";
import { WindowFrame } from "./host/WindowFrame/WindowFrame.tsx";
import { TextMenu } from "./host/TextMenu/TextMenu.tsx";
import { ThemeGallery } from "./primitives/ThemeGallery/ThemeGallery.tsx";
import { Slider } from "./primitives/Slider/Slider.tsx";
import { ColorField } from "./primitives/ColorField/ColorField.tsx";
import { ReaderPage } from "./layouts/ReaderPage/ReaderPage.tsx";
import { NoteContent } from "./blocks/NoteContent/NoteContent.tsx";
import { PrintPage } from "./layouts/PrintPage/PrintPage.tsx";
import { AppMark } from "./primitives/AppMark/AppMark.tsx";
import { StepMark } from "./primitives/StepMark/StepMark.tsx";
import { ItemCard } from "./primitives/ItemCard/ItemCard.tsx";
import { SaveState } from "./primitives/SaveState/SaveState.tsx";
import { Columns } from "./layouts/Columns/Columns.tsx";
import { IconLayout } from "./layouts/IconLayout/IconLayout.tsx";
import { StepDots } from "./primitives/StepDots/StepDots.tsx";
import { StatusRow } from "./primitives/StatusRow/StatusRow.tsx";
import { CodeBlock } from "./primitives/CodeBlock/CodeBlock.tsx";
import { VersionCompare } from "./primitives/VersionCompare/VersionCompare.tsx";
import { StrengthMeter } from "./primitives/StrengthMeter/StrengthMeter.tsx";
import { Switch } from "./primitives/Switch/Switch.tsx";
import { ProgressBar } from "./primitives/ProgressBar/ProgressBar.tsx";
import { DatePicker } from "./primitives/DatePicker/DatePicker.tsx";
import { ProjectMark } from "./primitives/ProjectMark/ProjectMark.tsx";
import { ImageFrame } from "./primitives/ImageFrame/ImageFrame.tsx";
import { ImageCrop } from "./primitives/ImageCrop/ImageCrop.tsx";
import { FontChoice } from "./primitives/FontChoice/FontChoice.tsx";
import { ProjectPill } from "./primitives/ProjectPill/ProjectPill.tsx";
import { OpenItem } from "./primitives/OpenItem/OpenItem.tsx";
import { NotePreviewRow } from "./primitives/NotePreviewRow/NotePreviewRow.tsx";
import { PickerButton } from "./primitives/PickerButton/PickerButton.tsx";
import { ScanRadar } from "./primitives/ScanRadar/ScanRadar.tsx";
import { OpenedFiles } from "./primitives/OpenedFiles/OpenedFiles.tsx";
import { TabSwitcher } from "./primitives/TabSwitcher/TabSwitcher.tsx";
import { ToolbarComposer } from "./primitives/ToolbarComposer/ToolbarComposer.tsx";
import { ProjectScope } from "./layouts/ProjectScope/ProjectScope.tsx";

/**
 * The closed registry: the renderer can create these and nothing else (DSY-06). The product site's
 * components aren't here: they render only at build time through site.ts's registry, so their styles
 * and tokens never ship in the app (PRF-14).
 */
export const registry = defineRegistry({
  EmptyState, NotificationRegion,
  SecureKeyField,
  OpenItem, NotePreviewRow, ImageCrop,
  ToolbarComposer,
  Text, Heading, Icon, Button, IconButton, Tooltip, SignalDot, TriggerButton, Divider, PopoverPanel, MenuButton, Shortcut, SearchField, SegmentedControl, DialogPanel, Spinner, CommitMark, Skeleton, LiveRegion, Toast, ResultList, Tabs, MorphPanel, TextField, PillButton, FileTree, VersionPane, WindowControls, ThemeGallery, Slider, ColorField, AppMark, StepMark, ItemCard, SaveState, StepDots, StatusRow, CodeBlock, VersionCompare, StrengthMeter, Switch, ProgressBar, DatePicker, ProjectMark, ImageFrame, FontChoice, ProjectPill, PickerButton, ScanRadar, OpenedFiles, TabSwitcher,
  Stack, Section, IconLayout, Inline, Columns, Surface, Layer, Center, AppRoot, ToolbarRow, Field, Positioner, Sheet, ProjectScope, ReaderPage, PrintPage, NoteContent,
  EditorSurface, TableControls, BlockHandle, WindowFrame, TextMenu,
  Trigger, Toolbar, Dialog,
});
