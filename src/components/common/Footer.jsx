import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.contenido}>
                <p>© 2026 Warmth · Audio Hi-Fi</p>
                <p className={styles.creditos}>
                    Fotografías: Wikimedia Commons (CC BY / CC BY-SA / CC0)
                </p>
            </div>
        </footer>
    );
}
