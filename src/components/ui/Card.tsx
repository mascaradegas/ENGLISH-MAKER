import { ReactNode } from 'react';
import './Card.css';

interface CardProps {
    children: ReactNode;
    className?: string;
    title?: string;
    description?: string;
    footer?: ReactNode;
}

export const Card = ({
    children,
    className = '',
    title,
    description,
    footer
}: CardProps) => {
    const classes = ['ui-card', className].filter(Boolean).join(' ');

    return (
        <div className={classes}>
            {(title || description) && (
                <div className="ui-card__header">
                    {title && <h3 className="ui-card__title">{title}</h3>}
                    {description && <p className="ui-card__description">{description}</p>}
                </div>
            )}
            <div className="ui-card__content">
                {children}
            </div>
            {footer && (
                <div className="ui-card__footer">
                    {footer}
                </div>
            )}
        </div>
    );
};
