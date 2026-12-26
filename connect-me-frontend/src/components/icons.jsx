function Icon({ children, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export const ChatIcon = (props) => (
  <Icon {...props}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></Icon>
)

export const FriendsIcon = (props) => (
  <Icon {...props}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87" />
    <path d="M16 3.13a4 4 0 010 7.75" />
  </Icon>
)

export const PersonIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </Icon>
)

export const GearIcon = (props) => (
  <Icon {...props}>
    <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4" />
    <circle cx="16" cy="6" r="2" />
    <circle cx="8" cy="12" r="2" />
    <circle cx="14" cy="18" r="2" />
  </Icon>
)

export const PlusIcon = (props) => <Icon {...props}><path d="M12 5v14M5 12h14" /></Icon>

export const PinIcon = (props) => (
  <Icon {...props}><path d="M12 17v5M9 3h6l-1 7 4 4v2H6v-2l4-4z" /></Icon>
)

export const BackIcon = (props) => <Icon {...props}><path d="M19 12H5M12 5l-7 7 7 7" /></Icon>

export const CloseIcon = (props) => <Icon {...props}><path d="M6 6l12 12M18 6L6 18" /></Icon>

export const CheckIcon = (props) => <Icon {...props}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>

export const SearchIcon = (props) => (
  <Icon {...props}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></Icon>
)

export const MoreIcon = (props) => <Icon {...props}><path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" /></Icon>

export const CameraIcon = (props) => (
  <Icon {...props}>
    <path d="M3 8a2 2 0 012-2h2.5L9 4h6l1.5 2H19a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
)

export const SmileIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.5a4.5 4.5 0 007 0M9 9.5h.01M15 9.5h.01" />
  </Icon>
)

export const UploadIcon = (props) => <Icon {...props}><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></Icon>

export const FileIcon = (props) => (
  <Icon {...props}><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5" /></Icon>
)

export const LinkIcon = (props) => (
  <Icon {...props}>
    <path d="M10 14a4.5 4.5 0 006.4 0l3-3A4.5 4.5 0 0013 4.6l-1 1" />
    <path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1" />
  </Icon>
)
