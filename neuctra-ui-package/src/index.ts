import "./style.css"; // 🔹 Global styles import (keep this as the only CSS import)

// ==============================
// ✅ BASIC COMPONENT EXPORTS
// ==============================

// Text Component Completed!
export { Text } from "./components/basic/Text";
export type { TextProps } from "./components/basic/Text";

// Button Component Completed!
export { Button } from "./components/basic/Button";
export type { ButtonProps } from "./components/basic/Button";

// IconButton Component Completed!
export { IconButton } from "./components/basic/IconButton";
export type { IconButtonProps } from "./components/basic/IconButton";

// Image Component Completed!
export { Image } from "./components/basic/Image";
export type { ImageProps } from "./components/basic/Image";

// Container Component Completed!
export { Container } from "./components/basic/Container";
export type { ContainerProps } from "./components/basic/Container";

// Avatar Component Completed!
export { Avatar } from "./components/basic/Avatar";
export type { AvatarProps } from "./components/basic/Avatar";

// Badge Component Completed!
export { Badge } from "./components/basic/Badge";
export type { BadgeProps } from "./components/basic/Badge";

// List Component Completed!
export { List, ListItem } from "./components/basic/List";
export type {
  BulletVariant,
  ListDensity,
  ListItemProps,
  ListItemType,
  ListProps,
  ListRenderItemParams,
  ListSize,
  ListType,
  ListVariant,
  NestedMode,
} from "./components/basic/List";

// Dropdown Component Completed!
export { Dropdown } from "./components/basic/Dropdown";
export type { DropdownProps, DropdownItem } from "./components/basic/Dropdown";

// Alerts & Notifications
export { ToastProvider, useToast, toast } from "./components/basic/Alert"; // ✅ react-hot-toast-style API
export type {
  AlertType,
  Toast,
  ToastVariant,
  ToastPosition,
  ToastFunction,
  ToastContextProps,
  ToastProviderProps,
} from "./components/basic/Alert";

// Accordions
export { Accordion } from "./components/basic/Accordion"; // ✅ Finalized
export type {
  AccordionItem,
  AccordionProps,
} from "./components/basic/Accordion";

// ✅ Checkbox, Radio & Switch Components
export { Checkbox } from "./components/basic/Checkbox";
export type { CheckboxGroupProps } from "./components/basic/Checkbox";
export { RadioGroup } from "./components/basic/RadioGroup";
export type { RadioGroupProps } from "./components/basic/RadioGroup";
export { Switch } from "./components/basic/Switch";
export type { SwitchGroupProps } from "./components/basic/Switch";

// Drawers
export {
  Drawer,
  DrawerButton,
  DrawerBody,
  DrawerHeader,
  DrawerFooter,
  DrawerContent,
  DrawerTriggerButton,
} from "./components/basic/Drawer"; // ✅ Finalized
export type {
  DrawerProps,
  DrawerButtonProps,
  DrawerContentProps,
  DrawerBodyProps,
  DrawerHeaderProps,
  DrawerFooterProps,
  DrawerTriggerProps,
} from "./components/basic/Drawer";

// Selects
export { Select } from "./components/basic/Select"; // ✅ Finalized
export type { SelectProps, SelectOption } from "./components/basic/Select";

// Forms & Inputs
export { Input } from "./components/basic/Input"; // ✅ Finalized
export type { InputFieldProps } from "./components/basic/Input";
export { Textarea } from "./components/basic/Textarea"; // ✅ Finalized
export type { TextareaProps } from "./components/basic/Textarea";

// Modals
export {
  Modal,
  ModalTriggerButton,
  ModalButton,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "./components/basic/Modal"; // ✅ Finalized
export type {
  ModalProps,
  ModalContentProps,
  ModalHeaderProps,
  ModalBodyProps,
  ModalFooterProps,
  ModalButtonProps,
  ModalTriggerButtonProps,
} from "./components/basic/Modal";

// Tables
export { Table, TBody, TD, THead, TH, TRow } from "./components/basic/Table"; // ✅ Finalized
export type {
  TableProps,
  TableSectionProps,
  TableCellProps,
  TRowProps,
} from "./components/basic/Table";

// Tabs
export {
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from "./components/basic/Tabs"; // ✅ Finalized
export type {
  TabsProps,
  TabListProps,
  TabProps,
  TabPanelsProps,
  TabPanelProps,
} from "./components/basic/Tabs";

// Theme Toggle Button
export { ThemeToggleButton } from "./components/basic/ThemeToggleButton"; // ✅ Finalized
export type { ThemeToggleContext, ThemeToggleProps } from "./components/basic/ThemeToggleButton";

// ==============================
// ✅ DATA DISPLAY COMPONENTS
// ==============================

export { Card, CardHeader, CardBody, CardFooter } from "./components/basic/Card";
export type {
  CardProps,
  CardHeaderProps,
  CardSectionProps,
} from "./components/basic/Card";

export { Divider } from "./components/basic/Divider";
export type { DividerProps } from "./components/basic/Divider";

export { Chip } from "./components/basic/Chip";
export type { ChipProps } from "./components/basic/Chip";

export { Kbd } from "./components/basic/Kbd";
export type { KbdProps } from "./components/basic/Kbd";

export { Skeleton } from "./components/basic/Skeleton";
export type { SkeletonProps } from "./components/basic/Skeleton";

export { Spinner } from "./components/basic/Spinner";
export type { SpinnerProps } from "./components/basic/Spinner";

export { Progress } from "./components/basic/Progress";
export type { ProgressProps } from "./components/basic/Progress";

export { Stat } from "./components/basic/Stat";
export type { StatProps } from "./components/basic/Stat";

export { EmptyState } from "./components/basic/EmptyState";
export type { EmptyStateProps } from "./components/basic/EmptyState";

export { Timeline } from "./components/basic/Timeline";
export type { TimelineProps, TimelineItem } from "./components/basic/Timeline";

// ==============================
// ✅ NAVIGATION COMPONENTS
// ==============================

export { Breadcrumb } from "./components/basic/Breadcrumb";
export type {
  BreadcrumbProps,
  BreadcrumbItem,
} from "./components/basic/Breadcrumb";

export { Pagination } from "./components/basic/Pagination";
export type { PaginationProps } from "./components/basic/Pagination";

export { Stepper } from "./components/basic/Stepper";
export type { StepperProps, StepperStep } from "./components/basic/Stepper";

// ==============================
// ✅ OVERLAY COMPONENTS
// ==============================

export { Tooltip } from "./components/basic/Tooltip";
export type { TooltipProps } from "./components/basic/Tooltip";

export { Popover } from "./components/basic/Popover";
export type { PopoverProps } from "./components/basic/Popover";

// ==============================
// ✅ EXTENDED FORM COMPONENTS
// ==============================

export { Slider } from "./components/basic/Slider";
export type { SliderProps } from "./components/basic/Slider";

export { NumberInput } from "./components/basic/NumberInput";
export type { NumberInputProps } from "./components/basic/NumberInput";

export { Rating } from "./components/basic/Rating";
export type { RatingProps } from "./components/basic/Rating";

export { TagInput } from "./components/basic/TagInput";
export type { TagInputProps } from "./components/basic/TagInput";

export { PinInput } from "./components/basic/PinInput";
export type { PinInputProps } from "./components/basic/PinInput";

export { FileUpload } from "./components/basic/FileUpload";
export type { FileUploadProps } from "./components/basic/FileUpload";

// ==============================
// ✅ v0.4.0 COMPONENTS
// ==============================

export { Callout } from "./components/basic/Callout";
export type { CalloutProps } from "./components/basic/Callout";

export { Toggle } from "./components/basic/Toggle";
export type { ToggleProps } from "./components/basic/Toggle";

export { ToggleGroup } from "./components/basic/ToggleGroup";
export type {
  ToggleGroupProps,
  ToggleGroupOption,
} from "./components/basic/ToggleGroup";

export { CopyButton } from "./components/basic/CopyButton";
export type { CopyButtonProps } from "./components/basic/CopyButton";

export { AvatarGroup } from "./components/basic/AvatarGroup";
export type { AvatarGroupProps } from "./components/basic/AvatarGroup";

export { Calendar } from "./components/basic/Calendar";
export type { CalendarProps } from "./components/basic/Calendar";

export { DatePicker } from "./components/basic/DatePicker";
export type { DatePickerProps } from "./components/basic/DatePicker";

export { TimePicker } from "./components/basic/TimePicker";
export type { TimePickerProps } from "./components/basic/TimePicker";

export { Carousel } from "./components/basic/Carousel";
export type { CarouselProps } from "./components/basic/Carousel";

// ==============================
// ✅ MODERN COMPONENT ADDITIONS
// ==============================

export {
  ThemeProvider,
  useTheme,
  useOptionalTheme,
  ThemeScript,
  getThemeScript,
  DEFAULT_THEME_STORAGE_KEY,
} from "./components/basic/ThemeProvider";
export type {
  ThemeMode,
  ThemeStorage,
  ThemeContextValue,
  ThemeProviderProps,
  ThemeScriptOptions,
} from "./components/basic/ThemeProvider";

export { CommandPalette } from "./components/basic/CommandPalette";
export type {
  CommandPaletteGroup,
  CommandPaletteItem,
  CommandPaletteProps,
} from "./components/basic/CommandPalette";

export { AppShell } from "./components/basic/AppShell";
export type { AppShellProps } from "./components/basic/AppShell";

export { Sidebar } from "./components/basic/Sidebar";
export type {
  SidebarItem,
  SidebarSection,
  SidebarProps,
} from "./components/basic/Sidebar";

export { AlertDialog } from "./components/basic/AlertDialog";
export type { AlertDialogProps } from "./components/basic/AlertDialog";

export { ContextMenu } from "./components/basic/ContextMenu";
export type {
  ContextMenuItem,
  ContextMenuProps,
} from "./components/basic/ContextMenu";

export { LoadingOverlay } from "./components/basic/LoadingOverlay";
export type { LoadingOverlayProps } from "./components/basic/LoadingOverlay";

export { ErrorBoundary } from "./components/basic/ErrorBoundary";
export type { ErrorBoundaryProps } from "./components/basic/ErrorBoundary";

export { OnboardingTour } from "./components/basic/OnboardingTour";
export type {
  TourStep,
  OnboardingTourProps,
} from "./components/basic/OnboardingTour";

export { AnnouncementBar } from "./components/basic/AnnouncementBar";
export type { AnnouncementBarProps } from "./components/basic/AnnouncementBar";

export { SkipLink } from "./components/basic/SkipLink";
export type { SkipLinkProps } from "./components/basic/SkipLink";

export { DataTable } from "./components/basic/DataTable";
export type {
  DataTableColumn,
  DataTableSort,
  DataTableProps,
} from "./components/basic/DataTable";

export { DateRangePicker } from "./components/basic/DateRangePicker";
export type {
  DateRange,
  DateRangePreset,
  DateRangePickerProps,
} from "./components/basic/DateRangePicker";

export { FilterBar } from "./components/basic/FilterBar";
export type {
  FilterOption,
  FilterDefinition,
  ActiveFilter,
  FilterBarProps,
} from "./components/basic/FilterBar";

export { Combobox } from "./components/basic/Combobox";
export type {
  ComboboxOption,
  ComboboxProps,
} from "./components/basic/Combobox";

export { RangeSlider } from "./components/basic/RangeSlider";
export type { RangeSliderProps } from "./components/basic/RangeSlider";

export { Wizard } from "./components/basic/Wizard";
export type { WizardStep, WizardProps } from "./components/basic/Wizard";

export { NotificationCenter } from "./components/basic/NotificationCenter";
export type {
  NotificationItemData,
  NotificationCenterProps,
} from "./components/basic/NotificationCenter";

export { Sparkline } from "./components/basic/Sparkline";
export type { SparklineProps } from "./components/basic/Sparkline";

export { BulkActionBar } from "./components/basic/BulkActionBar";
export type {
  BulkAction,
  BulkActionBarProps,
} from "./components/basic/BulkActionBar";

export { HoverCard } from "./components/basic/HoverCard";
export type { HoverCardProps } from "./components/basic/HoverCard";

export { CodeBlock } from "./components/basic/CodeBlock";
export type {
  CodeBlockTab,
  CodeBlockProps,
} from "./components/basic/CodeBlock";

export { ChatMessage, MessageList } from "./components/basic/ChatMessage";
export type {
  ChatMessageRole,
  ChatMessageProps,
  MessageListProps,
} from "./components/basic/ChatMessage";

export { VirtualList } from "./components/basic/VirtualList";
export type {
  VirtualListRenderProps,
  VirtualListProps,
} from "./components/basic/VirtualList";

export { TreeView } from "./components/basic/TreeView";
export type { TreeNode, TreeViewProps } from "./components/basic/TreeView";

export { TableOfContents } from "./components/basic/TableOfContents";
export type {
  TocHeading,
  TableOfContentsProps,
} from "./components/basic/TableOfContents";

export { ScrollArea } from "./components/basic/ScrollArea";
export type { ScrollAreaProps } from "./components/basic/ScrollArea";

export { ColorPicker } from "./components/basic/ColorPicker";
export type {
  ColorFormat,
  ColorPickerProps,
} from "./components/basic/ColorPicker";

export { DateTimePicker } from "./components/basic/DateTimePicker";
export type { DateTimePickerProps } from "./components/basic/DateTimePicker";

export { TimeRangePicker } from "./components/basic/TimeRangePicker";
export type {
  TimeRange,
  TimeRangePickerProps,
} from "./components/basic/TimeRangePicker";

export { ActionSheet } from "./components/basic/ActionSheet";
export type {
  ActionSheetAction,
  ActionSheetProps,
} from "./components/basic/ActionSheet";

export { BottomNavigation } from "./components/basic/BottomNavigation";
export type {
  BottomNavigationItem,
  BottomNavigationProps,
} from "./components/basic/BottomNavigation";

export { SwipeActions } from "./components/basic/SwipeActions";
export type {
  SwipeAction,
  SwipeActionsProps,
  SwipeActionsSide,
} from "./components/basic/SwipeActions";

export { Lightbox, ImageGallery } from "./components/basic/Lightbox";
export type {
  LightboxImage,
  LightboxProps,
  ImageGalleryProps,
} from "./components/basic/Lightbox";

export { AttachmentCard } from "./components/basic/AttachmentCard";
export type { AttachmentCardProps } from "./components/basic/AttachmentCard";

export { FormSection } from "./components/basic/FormSection";
export type { FormSectionProps } from "./components/basic/FormSection";

export { SettingRow } from "./components/basic/SettingRow";
export type { SettingRowProps } from "./components/basic/SettingRow";

export { Price, PriceTag } from "./components/basic/Price";
export type { PriceProps, PriceTagProps } from "./components/basic/Price";

export { ActivityHeatmap, HeatmapDay } from "./components/basic/ActivityHeatmap";
export type {
  HeatmapDayProps,
  ActivityHeatmapProps,
} from "./components/basic/ActivityHeatmap";

export { LiveAnnouncer } from "./components/basic/LiveAnnouncer";
export type { LiveAnnouncerProps } from "./components/basic/LiveAnnouncer";

export { VisuallyHidden } from "./components/basic/VisuallyHidden";
export type {
  VisuallyHiddenElement,
  VisuallyHiddenProps,
} from "./components/basic/VisuallyHidden";

export { FloatingToolbar, FloatingToolbarItem } from "./components/basic/FloatingToolbar";
export type {
  FloatingToolbarItemProps,
  FloatingToolbarProps,
} from "./components/basic/FloatingToolbar";

export { Menubar, MenubarMenu } from "./components/basic/Menubar";
export type {
  MenubarItem,
  MenubarMenuData,
  MenubarMenuProps,
  MenubarProps,
} from "./components/basic/Menubar";

export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "./components/basic/ResizablePanel";
export type {
  ResizablePanelGroupProps,
  ResizablePanelProps,
  ResizableHandleProps,
} from "./components/basic/ResizablePanel";

// Utilities
export { cn } from "./lib/cn";

// Merged components: the extra modes of each one (the old names stay as deprecated aliases).
export type { CheckboxProps } from "./components/basic/Checkbox";
export type { SliderAllProps } from "./components/basic/Slider";
export type { DatePickerAllProps } from "./components/basic/DatePicker";
export type { TimePickerAllProps } from "./components/basic/TimePicker";
export type { SelectAllProps } from "./components/basic/Select";
export type { ModalDrawerProps, ModalSheetProps } from "./components/basic/Modal";
export type { PopoverHoverProps } from "./components/basic/Popover";
export type { DropdownContextMenuProps } from "./components/basic/Dropdown";
export type { LightboxGalleryProps } from "./components/basic/Lightbox";
export type { BadgeRemovableProps } from "./components/basic/Badge";
export type { ButtonIconModeProps, ButtonCopyModeProps } from "./components/basic/Button";
export type { CalloutBannerProps } from "./components/basic/Callout";
export type { FloatingToolbarSelectionProps } from "./components/basic/FloatingToolbar";
export type { WizardStepsOnlyProps } from "./components/basic/Wizard";
export type { SpinnerOverlayProps } from "./components/basic/Spinner";
export type { ListTreeProps } from "./components/basic/List";

// Shared icon box style: the `iconVariant` prop ("plain" | "soft" | "solid") on components with a decorative icon.
export { iconBoxClass } from "./lib/iconBox";
export type { IconVariant, IconTone, IconBoxSize } from "./lib/iconBox";
