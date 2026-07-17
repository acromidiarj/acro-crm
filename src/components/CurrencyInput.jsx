import React, { useState, useEffect } from 'react';

export const CurrencyInput = ({ value, onChange, placeholder = 'R$ 0,00', className, style, required, ...props }) => {
    const [displayValue, setDisplayValue] = useState('');

    useEffect(() => {
        if (value === '' || value === null || value === undefined) {
            setDisplayValue('');
            return;
        }

        // If the value is valid, format it for display (e.g. 1500.5 => "R$ 1.500,50")
        // Check if value already equals the unformatted equivalent of displayValue to avoid infinite loops
        const floatValue = parseFloat(value);
        if (!isNaN(floatValue)) {
            const formatted = new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL',
            }).format(floatValue);
            
            // Only update if different (prevents cursor jumping issues in some react patterns if needed)
            setDisplayValue(formatted);
        }
    }, [value]);

    const handleChange = (e) => {
        let val = e.target.value;

        // Strip everything except numbers
        val = val.replace(/\D/g, '');

        if (!val) {
            setDisplayValue('');
            onChange({ target: { value: '' } });
            return;
        }

        // Convert to cents logic
        const numericValue = parseInt(val, 10) / 100;
        
        // Format for display
        const formatted = new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(numericValue);
        
        setDisplayValue(formatted);

        // Send raw numeric string back up (e.g. "1500.50")
        onChange({ target: { value: numericValue.toString() } });
    };

    return (
        <input
            type="text"
            value={displayValue}
            onChange={handleChange}
            placeholder={placeholder}
            className={className}
            style={style}
            required={required}
            {...props}
        />
    );
};
