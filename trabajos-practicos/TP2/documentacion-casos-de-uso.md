# Documentación de Casos de Uso – MendozaStock

## CU01 – Iniciar sesión

- **Actor principal:** Administrador del comercio, Operador del comercio y Sistema cliente externo.
- **Precondición:** El usuario debe estar registrado y tener una cuenta activa.
- **Flujo principal:**
  1. El actor envía sus credenciales.
  2. El sistema valida los datos.
  3. El sistema verifica la cuenta y sus permisos.
  4. El sistema genera un token JWT.
  5. El actor recibe el token de acceso.
- **Flujo alternativo:** Si las credenciales son incorrectas o la cuenta está inactiva, el sistema rechaza el acceso.
- **Postcondición:** El actor queda autenticado y puede acceder a las operaciones autorizadas.

## CU02 – Gestionar productos

- **Actor principal:** Administrador del comercio.
- **Precondición:** El administrador debe estar autenticado.
- **Flujo principal:**
  1. El administrador solicita gestionar productos.
  2. El sistema muestra las operaciones disponibles.
  3. El administrador crea, consulta, modifica o elimina un producto.
  4. El sistema valida y guarda los cambios.
- **Flujo alternativo:** Si los datos son inválidos o el producto no existe, el sistema informa el error.
- **Postcondición:** Los productos del comercio quedan actualizados.

## CU03 – Gestionar categorías

- **Actor principal:** Administrador del comercio.
- **Precondición:** El administrador debe estar autenticado.
- **Flujo principal:**
  1. El administrador solicita gestionar categorías.
  2. El sistema muestra las categorías existentes.
  3. El administrador crea, consulta, modifica o elimina una categoría.
  4. El sistema valida y guarda los cambios.
- **Flujo alternativo:** Si la categoría está asociada a productos o los datos son inválidos, el sistema informa el problema.
- **Postcondición:** Las categorías del comercio quedan actualizadas.

## CU04 – Consultar stock

- **Actor principal:** Administrador del comercio, Operador del comercio y Sistema cliente externo.
- **Precondición:** El actor debe estar autenticado y autorizado.
- **Flujo principal:**
  1. El actor solicita consultar el stock.
  2. El sistema identifica el comercio asociado a la sesión.
  3. El sistema obtiene las existencias de sus productos.
  4. El sistema devuelve la información solicitada.
- **Flujo alternativo:** Si no existen productos o no se encuentran resultados, el sistema devuelve una lista vacía.
- **Postcondición:** El actor obtiene información actualizada del stock de su comercio.

## CU05 – Registrar entrada de stock

- **Actor principal:** Administrador del comercio y Operador del comercio.
- **Precondición:** El actor debe estar autenticado y el producto debe existir.
- **Flujo principal:**
  1. El actor selecciona el producto.
  2. Ingresa la cantidad que se incorpora.
  3. El sistema valida la cantidad.
  4. El sistema incrementa las existencias.
  5. El sistema registra el movimiento de entrada.
- **Flujo alternativo:** Si la cantidad no es válida o el producto no existe, el sistema rechaza la operación.
- **Postcondición:** El stock aumenta y queda registrado el movimiento.

## CU06 – Registrar salida de stock

- **Actor principal:** Administrador del comercio y Operador del comercio.
- **Precondición:** El actor debe estar autenticado y el producto debe existir.
- **Flujo principal:**
  1. El actor selecciona el producto.
  2. Ingresa la cantidad que se retira.
  3. El sistema valida que exista stock suficiente.
  4. El sistema descuenta las existencias.
  5. El sistema registra el movimiento de salida.
- **Flujo alternativo:** Si la cantidad supera el stock disponible o no es válida, el sistema rechaza la operación.
- **Postcondición:** El stock disminuye y queda registrado el movimiento.

## CU07 – Consultar movimientos

- **Actor principal:** Administrador del comercio y Operador del comercio.
- **Precondición:** El actor debe estar autenticado y autorizado.
- **Flujo principal:**
  1. El actor solicita consultar los movimientos.
  2. El sistema identifica el comercio asociado.
  3. El sistema recupera los movimientos registrados.
  4. El sistema muestra la información.
- **Flujo alternativo:** Si no existen movimientos, el sistema informa que no hay registros disponibles.
- **Postcondición:** El actor visualiza el historial de movimientos de su comercio.