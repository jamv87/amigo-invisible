// Configuración de la web del amigo invisible.
// apiUrl: la URL de la aplicación web de Apps Script (termina en /exec).
//         Si la dejas vacía, la web funciona en modo de prueba, guardando todo solo en tu navegador.
// publicUrl: la dirección pública de la web (por ejemplo https://TU-USUARIO.github.io/amigo-invisible/).
//            Si la dejas vacía, se usa la dirección desde la que se abre.
window.AMIGO_CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/AKfycbzoxepv4xSWDHchw_3RQfaAbdMT-JdwaBAl3acVQyCeR8xCa6rjnceJ8HwdSHWuq34QRQ/exec',
  publicUrl: 'https://jamv87.github.io/amigo-invisible/',
  // palette: colores de la web: 'abeto', 'ciruela', 'azul' o 'rosa'.
  palette: 'azul',
  defaultPeople: [
    { name: 'Victor', home: 'Vitores Rodriguez' },
    { name: 'Marjorie', home: 'Vitores Rodriguez' },
    { name: 'Abuela', home: 'Vitores Rodriguez' },
    { name: 'Dayana', home: 'Vitores Rodriguez' },
    { name: 'Kim', home: 'Vitores Rodriguez' },
    { name: 'Andres', home: 'Montiel Sanchez-Pardo' },
    { name: 'Alicia', home: 'Montiel Sanchez-Pardo' },
    { name: 'Abuelo Juan', home: 'Montiel Vitores' },
    { name: 'Dani', home: 'Montiel Vitores' },
    { name: 'Maria', home: 'Magan Sanchez-Pardo' },
    { name: 'Alberto', home: 'Magan Sanchez-Pardo' }
  ]
};
