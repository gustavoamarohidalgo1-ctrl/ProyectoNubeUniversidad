package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.LocalOffer
import androidx.compose.material.icons.outlined.MonitorHeart
import androidx.compose.material.icons.outlined.SmartToy
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.ui.components.HDImage

@Composable
fun MoreScreen(vm: CineplanetViewModel) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Socio Cineplanet Profile Shortcut Card
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { vm.showSocioModal = true },
            shape = RoundedCornerShape(16.dp),
            color = CineplanetColors.White,
            shadowElevation = 1.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(CineplanetColors.BlueSocio),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = vm.socioFirstName.take(1),
                        color = Color.White,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Black
                    )
                }
                Spacer(Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "${vm.socioFirstName} ${vm.socioLastNamePaternal}",
                        color = CineplanetColors.Navy,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        text = "Socio Clásico · ${vm.socioVisits2026} visitas · ${vm.socioPoints} pts",
                        color = CineplanetColors.TextSecondary,
                        fontSize = 12.sp
                    )
                }
                Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = CineplanetColors.Crimson)
            }
        }

        Text(
            text = "Mi Experiencia Cineplanet",
            color = CineplanetColors.TextSecondary,
            fontSize = 12.5.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(start = 4.dp, top = 4.dp)
        )

        MoreMenuRow(
            icon = Icons.Outlined.ConfirmationNumber,
            iconBg = CineplanetColors.Crimson.copy(alpha = 0.12f),
            iconTint = CineplanetColors.Crimson,
            title = "Mis Compras y Entradas QR",
            subtitle = "${vm.purchasedPasses.size} entrada(s) digital(es) guardada(s)",
            onClick = { vm.showPassesScreen = true }
        )

        MoreMenuRow(
            icon = Icons.Outlined.SmartToy,
            iconBg = CineplanetColors.Navy.copy(alpha = 0.12f),
            iconTint = CineplanetColors.Navy,
            title = "Mayi · Asesora Virtual",
            subtitle = "Ayuda con Yape Promos, cartelera y soporte",
            onClick = { vm.showMayiDialog = true }
        )

        MoreMenuRow(
            icon = Icons.Outlined.LocalOffer,
            iconBg = CineplanetColors.GoldPrime.copy(alpha = 0.16f),
            iconTint = CineplanetColors.GoldPrime,
            title = "Promociones y Beneficios",
            subtitle = "Martes Loco 35%, Yape Promos y Salas Prime",
            onClick = { vm.showPromotionsScreen = true }
        )

        Text(
            text = "Soporte y Estado",
            color = CineplanetColors.TextSecondary,
            fontSize = 12.5.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(start = 4.dp, top = 4.dp)
        )

        MoreMenuRow(
            icon = Icons.Outlined.MonitorHeart,
            iconBg = if (vm.apiOnline) CineplanetColors.SuccessBg else CineplanetColors.WarningBg,
            iconTint = if (vm.apiOnline) CineplanetColors.SuccessGreen else CineplanetColors.WarningAmber,
            title = "Estado del servicio",
            subtitle = if (vm.apiOnline)
                "En línea · Azure Cloud (${vm.telemetryHistory.size} ops)"
            else "Diagnóstico y telemetría de plataforma",
            onClick = { vm.showObservabilityScreen = true }
        )

        Spacer(Modifier.height(2.dp))

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = CineplanetColors.White
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                Text(
                    text = "Cineplanet Perú · Versión 5.2.1",
                    color = CineplanetColors.Navy,
                    fontSize = 12.5.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = "Cineplex S.A. · Atención al cliente · Libro de Reclamaciones · Términos y Condiciones",
                    color = CineplanetColors.TextMuted,
                    fontSize = 11.sp,
                    lineHeight = 15.sp
                )
            }
        }
    }
}

@Composable
private fun MoreMenuRow(
    icon: ImageVector,
    iconBg: Color,
    iconTint: Color,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        color = CineplanetColors.White,
        shadowElevation = 1.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(iconBg),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = iconTint, modifier = Modifier.size(21.dp))
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(title, color = CineplanetColors.Navy, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
                Text(subtitle, color = CineplanetColors.TextSecondary, fontSize = 11.5.sp)
            }
            Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = CineplanetColors.Crimson)
        }
    }
}

@Composable
fun PromotionsScreen(
    vm: CineplanetViewModel,
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .statusBarsPadding()
                .height(54.dp)
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Volver", tint = CineplanetColors.Navy)
            }
            Text("Promociones y Beneficios", color = CineplanetColors.Navy, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
        }
        HorizontalDivider(color = CineplanetColors.Divider)

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                VisualPromoCard(
                    imageKey = "hero_blockbuster",
                    badge = "35% DSCTO",
                    title = "Martes Loco Cineplanet",
                    desc = "Disfruta tus estrenos favoritos cada martes con 35% de descuento automático en salas 2D, XTREME y PRIME.",
                    code = null,
                    accent = CineplanetColors.Crimson
                )
            }
            item {
                VisualPromoCard(
                    imageKey = "dulceria_combo_2",
                    badge = "YAPE PROMOS",
                    title = "S/ 12.00 de descuento con Yape",
                    desc = "Ingresa el código promocional en el paso Entradas al comprar desde la app y obtén S/ 12.00 de ahorro inmediato.",
                    code = "YAPE26",
                    accent = CineplanetColors.YapePurple
                )
            }
            item {
                VisualPromoCard(
                    imageKey = "dulceria_hotdog_charrua",
                    badge = "SALAS PRIME",
                    title = "Hot Dog Charrúa & Americano",
                    desc = "Nueva carta gourmet disponible en CP San Miguel, Alcázar Miraflores y Salaverry desde la pestaña Dulcería.",
                    code = null,
                    accent = CineplanetColors.GoldPrime
                )
            }
            item {
                VisualPromoCard(
                    imageKey = "dulceria_combo_familiar",
                    badge = "SOCIO CINEPLANET",
                    title = "Ahorro exclusivo para Socios",
                    desc = "Activa tu tarifa Socio en Dulcería o usa el código en tus entradas para descuentos adicionales en todos los cines.",
                    code = "SOCIO20",
                    accent = CineplanetColors.BlueSocio
                )
            }
        }
    }
}

@Composable
private fun VisualPromoCard(
    imageKey: String,
    badge: String,
    title: String,
    desc: String,
    code: String?,
    accent: Color
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = CineplanetColors.White,
        shadowElevation = 2.dp
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(160.dp)
            ) {
                HDImage(
                    resId = MockCatalog.drawableResFor(imageKey),
                    contentDescription = title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                Box(
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(12.dp)
                        .clip(RoundedCornerShape(50))
                        .background(accent)
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = badge,
                        color = Color.White,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black
                    )
                }
            }
            Column(
                modifier = Modifier.padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(title, color = CineplanetColors.Navy, fontSize = 16.5.sp, fontWeight = FontWeight.ExtraBold)
                Text(desc, color = CineplanetColors.TextSecondary, fontSize = 13.sp, lineHeight = 18.sp)
                if (code != null) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.padding(top = 4.dp)
                    ) {
                        Text("CÓDIGO:", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.TextMuted)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(accent.copy(alpha = 0.13f))
                                .padding(horizontal = 10.dp, vertical = 3.dp)
                        ) {
                            Text(
                                text = code,
                                color = accent,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Black,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                }
            }
        }
    }
}
