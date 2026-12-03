package edu.utp.g1.cineplanetlima.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import java.util.Locale

object CineplanetColors {
    val Navy = Color(0xFF0B3B78)
    val NavyDark = Color(0xFF06254E)
    val NavyRoyal = Color(0xFF004A8C)
    val Crimson = Color(0xFFD81B54)
    val CrimsonBright = Color(0xFFE50246)
    val White = Color(0xFFFFFFFF)
    val Canvas = Color(0xFFF2F4F7)
    val Divider = Color(0xFFE2E8F0)
    val TextPrimary = Color(0xFF0F172A)
    val TextSecondary = Color(0xFF475569)
    val TextMuted = Color(0xFF8C95A2)

    val SuccessGreen = Color(0xFF15803D)
    val SuccessBg = Color(0xFFDCFCE7)
    val WarningAmber = Color(0xFFB45309)
    val WarningBg = Color(0xFFFEF3C7)
    val ErrorRed = Color(0xFFB91C1C)
    val ErrorBg = Color(0xFFFEE2E2)
    val PurpleFunctional = Color(0xFF6D28D9)
    val PurpleBg = Color(0xFFEDE9FE)
    val YapePurple = Color(0xFF742284)
    val YapeTeal = Color(0xFF00C2A8)
    val GoldPrime = Color(0xFFC9982B)
    val BlueSocio = Color(0xFF0066CC)

    // Dark SRE console tokens
    val SreSurface = Color(0xFF0B1221)
    val SreCard = Color(0xFF132038)
    val SreBorder = Color(0xFF233554)
}

private val CineplanetLightScheme = lightColorScheme(
    primary = CineplanetColors.Navy,
    onPrimary = CineplanetColors.White,
    primaryContainer = Color(0xFFDCEAFE),
    onPrimaryContainer = CineplanetColors.NavyDark,
    secondary = CineplanetColors.Crimson,
    onSecondary = CineplanetColors.White,
    secondaryContainer = Color(0xFFFCE7F3),
    onSecondaryContainer = Color(0xFF831843),
    background = CineplanetColors.Canvas,
    onBackground = CineplanetColors.TextPrimary,
    surface = CineplanetColors.White,
    onSurface = CineplanetColors.TextPrimary,
    surfaceVariant = Color(0xFFEFF3F8),
    onSurfaceVariant = CineplanetColors.TextSecondary,
    outline = CineplanetColors.Divider,
    error = CineplanetColors.ErrorRed,
    onError = CineplanetColors.White
)

private val CineplanetTypography = Typography(
    headlineMedium = TextStyle(
        fontWeight = FontWeight.ExtraBold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.3).sp
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 26.sp
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp
    )
)

fun formatSoles(amount: Double): String =
    String.format(Locale.US, "S/ %.2f", amount)

@Composable
fun CineplanetTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = CineplanetLightScheme,
        typography = CineplanetTypography,
        content = content
    )
}
