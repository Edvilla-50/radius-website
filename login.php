
<?php
session_start();

$error = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!empty($email) && !empty($password)) {

        $data = [
            "email" => $email,
            "password" => $password
        ];

        $ch = curl_init("https://radius-backend-0qv8.onrender.com/user/login");

        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Content-Type: application/json"
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode == 200 && $response !== false) {

            $json = json_decode($response, true);

            if (isset($json['userId'])) {
                $_SESSION['userId'] = $json['userId'];
                $_SESSION['name'] = $json['name'] ?? '';

                header("Location: dashboard.php?id=" . urlencode($json['userId']));
                exit;
            } else {
                $error = "Something went wrong. Please try again.";
            }

        } else {
            $error = "Invalid email or password";
        }

    } else {
        $error = "Please enter email and password";
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<link rel="icon" type="image/png" href="/image/appstore.png?v=2">

<title>Login • Radius</title>

<style>
    * {
        box-sizing: border-box;
    }

    body {
        margin: 0;
        font-family: 'Inter', Arial, sans-serif;
        background: radial-gradient(circle at top, #1a1a1a, #0d0d0d 70%);
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        color: white;
        overflow: hidden;
        padding: 20px;
    }

    /* Floating blurred circles */
    .bg-circle {
        position: fixed;
        width: 350px;
        height: 350px;
        border-radius: 50%;
        filter: blur(120px);
        opacity: 0.35;
        animation: float 12s infinite ease-in-out;
        pointer-events: none;
    }

    .c1 {
        background: #ff6b00;
        top: -80px;
        left: -80px;
    }

    .c2 {
        background: #ff3c00;
        bottom: -80px;
        right: -80px;
        animation-delay: 3s;
    }

    @keyframes float {
        0%, 100% {
            transform: translateY(0px);
        }

        50% {
            transform: translateY(40px);
        }
    }

    /* Login card */
    .card {
        width: 100%;
        max-width: 380px;
        padding: 40px 32px;
        border-radius: 22px;
        background: rgba(255,255,255,0.08);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        box-shadow: 0 10px 40px rgba(0,0,0,0.55);
        animation: fadeIn 0.7s ease;
        position: relative;
        z-index: 10;
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }

        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .logo {
        text-align: center;
        font-size: 34px;
        font-weight: 800;
        margin-bottom: 6px;
        letter-spacing: 1.5px;
        color: #ff6b00;
        text-shadow: 0 0 12px rgba(255,107,0,0.4);
    }

    h2 {
        text-align: center;
        margin: 0 0 28px;
        font-weight: 500;
        color: #eaeaea;
        font-size: 18px;
    }

    /* Form layout */
    form {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 14px;
    }

    /* Email and password fields */
    input {
        display: block;
        width: 100%;
        height: 48px;
        padding: 0 14px;
        margin: 0;
        border-radius: 12px;
        border: 1px solid rgba(255,255,255,0.15);
        background: rgba(255,255,255,0.12);
        color: white;
        font-size: 15px;
        font-family: inherit;
        transition: 0.2s;
    }

    input:focus {
        outline: none;
        border-color: #ff6b00;
        background: rgba(255,255,255,0.18);
        box-shadow: 0 0 0 2px rgba(255,107,0,0.12);
    }

    input::placeholder {
        color: #cfcfcf;
    }

    /* Login button */
    button {
        display: block;
        width: 100%;
        height: 48px;
        padding: 0 14px;
        margin: 4px 0 0;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #ff6b00, #ff8533);
        color: white;
        font-family: inherit;
        font-size: 17px;
        font-weight: 600;
        cursor: pointer;
        transition: 0.2s;
    }

    button:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(255,107,0,0.35);
    }

    button:active {
        transform: translateY(0);
    }

    .error {
        color: #ff4d4d;
        text-align: center;
        margin: 0 0 14px;
        font-size: 14px;
    }

    @media (max-width: 480px) {
        .card {
            padding: 32px 24px;
        }

        .logo {
            font-size: 30px;
        }
    }
</style>
</head>

<body>

<div class="bg-circle c1"></div>
<div class="bg-circle c2"></div>

<div class="card">

    <div class="logo">RADIUS</div>

    <h2>Sign in to continue</h2>

    <?php if (!empty($error)): ?>
        <p class="error">
            <?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?>
        </p>
    <?php endif; ?>

    <form method="POST">

        <input
            type="email"
            name="email"
            placeholder="Email"
            autocomplete="email"
            required
        >

        <input
            type="password"
            name="password"
            placeholder="Password"
            autocomplete="current-password"
            required
        >

        <button type="submit">Login</button>

    </form>

</div>

</body>
</html>
