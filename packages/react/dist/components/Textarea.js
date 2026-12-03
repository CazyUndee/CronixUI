import { jsx as _jsx } from "react/jsx-runtime";
import * as React from 'react';
export const Textarea = React.forwardRef(({ error = false, className = '', ...props }, ref) => {
    return (_jsx("textarea", { ref: ref, className: `cn-input cn-textarea ${error ? 'cn-input-error' : ''} ${className}`.trim(), ...props }));
});
Textarea.displayName = 'Textarea';
export default Textarea;
//# sourceMappingURL=Textarea.js.map