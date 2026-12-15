# EECMS

##  Configuration

If EECMS is not working properly due to missing administrator credentials, follow one of the configuration methods below.

### Option 1: Configure Environment Variables in IntelliJ IDEA

If you are using IntelliJ IDEA, follow these steps:

1. Navigate to **Run → Edit Configurations**.
2. Select your application run configuration.
3. Locate the **Environment Variables** field.
4. Add the following environment variables:

   ```env
   ADMIN_USERNAME=admin;ADMIN_PASSWORD=yourpassword
   ```
5. Replace yourpassword with any password of your choice.
6. Save the configuration and restart the application.

### Option 2: Configure `application.properties`

Alternatively, you can configure the administrator credentials directly in your `application.properties` file.
Add the following properties:

  ```properties
  app.admin.username=${ADMIN_USERNAME:admin}
  app.admin.password=${ADMIN_PASSWORD:yourpassword}
  ```
Replace yourpassword with your preferred password.

### How It Works

The application reads administrator credentials from environment variables:
  - ADMIN_USERNAME: Administrator username. Defaults to admin if not provided.
  - ADMIN_PASSWORD: Administrator password. Defaults to yourpassword if not provided.

Note: Environment variables take precedence over the default values defined in application.properties.




