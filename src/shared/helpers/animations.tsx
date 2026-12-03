

// Shared variants for list items
export const itemVariants = {
    initial: { opacity: 0, y: 12, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, x: -24, scale: 0.98 },
};

// Smooth expand/collapse for the create and edit forms
export const collapseVariants = {
    initial: { height: 0, opacity: 0 },
    animate: { height: 'auto', opacity: 1 },
    exit: { height: 0, opacity: 0 },
};

export const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
};

export const section = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};