import * as React from 'react';
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    clickable?: boolean;
}
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface CardIconProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface CardTitleProps extends React.HTMLAttributes<HTMLDivElement> {
}
export interface CardSubtitleProps extends React.HTMLAttributes<HTMLDivElement> {
}
export declare const Card: React.FC<CardProps> & {
    Header: React.FC<CardHeaderProps>;
    Body: React.FC<CardBodyProps>;
    Footer: React.FC<CardFooterProps>;
    Icon: React.FC<CardIconProps>;
    Title: React.FC<CardTitleProps>;
    Subtitle: React.FC<CardSubtitleProps>;
};
export default Card;
//# sourceMappingURL=Card.d.ts.map