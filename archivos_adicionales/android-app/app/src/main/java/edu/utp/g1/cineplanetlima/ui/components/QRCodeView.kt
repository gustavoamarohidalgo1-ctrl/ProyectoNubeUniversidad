package edu.utp.g1.cineplanetlima.ui.components

import android.graphics.Bitmap
import android.graphics.Color as AndroidColor
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Fastfood
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.KeyboardArrowUp
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.TelemetryMode
import edu.utp.g1.cineplanetlima.model.TicketPass
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.theme.formatSoles

fun generateQrImageBitmap(payload: String, sizePx: Int = 512): ImageBitmap {
    val hints = mapOf(EncodeHintType.MARGIN to 1)
    val matrix = QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, sizePx, sizePx, hints)
    val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
    for (y in 0 until sizePx) {
        for (x in 0 until sizePx) {
            bmp.setPixel(x, y, if (matrix[x, y]) AndroidColor.BLACK else AndroidColor.WHITE)
        }
    }
    return bmp.asImageBitmap()
}

@Composable
fun QRCodeImage(
    payload: String,
    size: Dp = 176.dp,
    modifier: Modifier = Modifier
) {
    val qrBitmap = remember(payload) { generateQrImageBitmap(payload) }
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(14.dp))
            .background(Color.White)
            .border(1.dp, CineplanetColors.Divider, RoundedCornerShape(14.dp))
            .padding(10.dp),
        contentAlignment = Alignment.Center
    ) {
        Image(
            bitmap = qrBitmap,
            contentDescription = "Código QR $payload",
            modifier = Modifier.size(size)
        )
    }
}

@Composable
fun GoogleWalletPassCard(
    pass: TicketPass,
    modifier: Modifier = Modifier
) {
    var selectedQrTab by remember(pass.id) { mutableIntStateOf(0) }
    var showTechnicalDetails by remember(pass.id) { mutableStateOf(false) }
    val hasDulceria = pass.dulceriaCode != null && pass.combos.isNotEmpty()
    val activeCode = if (selectedQrTab == 1 && pass.dulceriaCode != null) pass.dulceriaCode else pass.bookingCode
    val qrPayload = "CINEPLANET|${activeCode}|${pass.complexCode}|${pass.seats.joinToString(",")}"

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        color = CineplanetColors.White,
        shadowElevation = 4.dp
    ) {
        Column {
            // Google Wallet style navy gradient top strip
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.horizontalGradient(
                            listOf(CineplanetColors.NavyDark, CineplanetColors.Navy, CineplanetColors.NavyRoyal)
                        )
                    )
                    .padding(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.AccountBalanceWallet,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = "GOOGLE WALLET · CINEPLANET",
                                color = Color.White.copy(alpha = 0.9f),
                                fontSize = 9.5.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 0.7.sp
                            )
                        }

                        Text(
                            text = pass.movieTitle,
                            color = Color.White,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            text = "${pass.cinemaName} · ${pass.room}",
                            color = Color.White.copy(alpha = 0.88f),
                            fontSize = 12.5.sp
                        )
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(CineplanetColors.Crimson)
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(
                                text = pass.formatLabel,
                                color = Color.White,
                                fontSize = 9.5.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    HDImage(
                        resId = MockCatalog.drawableResFor(pass.posterKey),
                        contentDescription = pass.movieTitle,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(56.dp, 76.dp)
                            .clip(RoundedCornerShape(8.dp))
                    )
                }
            }

            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    PassInfoField("FECHA", pass.dateLabel)
                    PassInfoField("HORA", pass.time, Alignment.CenterHorizontally)
                    PassInfoField("BUTACAS", pass.seats.joinToString(", "), Alignment.End)
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "${pass.paymentMethodLabel} · ${pass.receiptType}",
                        fontSize = 11.5.sp,
                        color = CineplanetColors.TextSecondary
                    )
                    Text(
                        text = "TOTAL ${formatSoles(pass.totalAmount)}",
                        fontSize = 12.5.sp,
                        fontWeight = FontWeight.Black,
                        color = CineplanetColors.Navy
                    )
                }

                if (hasDulceria) {
                    SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                        SegmentedButton(
                            selected = selectedQrTab == 0,
                            onClick = { selectedQrTab = 0 },
                            shape = SegmentedButtonDefaults.itemShape(0, 2),
                            icon = {
                                Icon(Icons.Outlined.ConfirmationNumber, null, modifier = Modifier.size(16.dp))
                            }
                        ) {
                            Text("QR Sala", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                        SegmentedButton(
                            selected = selectedQrTab == 1,
                            onClick = { selectedQrTab = 1 },
                            shape = SegmentedButtonDefaults.itemShape(1, 2),
                            icon = {
                                Icon(Icons.Outlined.Fastfood, null, modifier = Modifier.size(16.dp))
                            }
                        ) {
                            Text("QR Dulcería", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                QRCodeImage(payload = qrPayload, size = 168.dp)

                Text(
                    text = activeCode,
                    color = CineplanetColors.Navy,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Black,
                    fontFamily = FontFamily.Monospace,
                    letterSpacing = 1.sp
                )

                if (pass.combos.isNotEmpty()) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(CineplanetColors.Canvas)
                            .padding(10.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "DULCERÍA INCLUIDA (RETIRO EXPRESS)",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = CineplanetColors.Navy
                        )
                        pass.combos.forEach { line ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                if (line.imageKey != null) {
                                    Image(
                                        painter = painterResource(id = MockCatalog.drawableResFor(line.imageKey)),
                                        contentDescription = line.name,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .size(44.dp, 34.dp)
                                            .clip(RoundedCornerShape(6.dp))
                                    )
                                }
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = "${line.quantity}× ${line.name}",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = CineplanetColors.TextPrimary
                                    )
                                    line.customizationNote?.let { note ->
                                        Text(
                                            text = note,
                                            fontSize = 10.sp,
                                            color = CineplanetColors.Crimson
                                        )
                                    }
                                }
                                Text(
                                    text = formatSoles(line.subtotal),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = CineplanetColors.Navy
                                )
                            }
                        }
                    }
                }

                HorizontalDivider(color = CineplanetColors.Divider)

                // Discreet Collapsible Technical Transaction Details (W3C Trace for live SRE demos)
                Column(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .clickable { showTechnicalDetails = !showTechnicalDetails }
                            .padding(vertical = 4.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(Icons.Outlined.Description, null, tint = CineplanetColors.TextMuted, modifier = Modifier.size(15.dp))
                            Text(
                                text = "Detalles técnicos de transacción",
                                color = CineplanetColors.TextSecondary,
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Icon(
                            imageVector = if (showTechnicalDetails) Icons.Rounded.KeyboardArrowUp else Icons.Rounded.KeyboardArrowDown,
                            contentDescription = null,
                            tint = CineplanetColors.Navy,
                            modifier = Modifier.size(18.dp)
                        )
                    }

                    AnimatedVisibility(visible = showTechnicalDetails) {
                        Column(
                            modifier = Modifier
                                .padding(top = 8.dp)
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(CineplanetColors.Canvas)
                                .padding(10.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("Canal: android-app · ${pass.telemetry.endpoint}", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = CineplanetColors.Navy, fontFamily = FontFamily.Monospace)
                                Text(
                                    text = if (pass.telemetry.mode == TelemetryMode.LIVE_API) "Azure Cloud Live" else "Local",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (pass.telemetry.mode == TelemetryMode.LIVE_API) CineplanetColors.SuccessGreen else CineplanetColors.WarningAmber
                                )
                            }
                            Text(
                                text = "HTTP ${pass.telemetry.httpStatus} · ${pass.telemetry.latencyMs} ms · ${pass.complexCode}",
                                fontSize = 10.5.sp,
                                color = CineplanetColors.TextSecondary,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = "Trace ID: ${pass.telemetry.traceId}",
                                fontSize = 10.sp,
                                color = CineplanetColors.TextMuted,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PassInfoField(
    label: String,
    value: String,
    alignment: Alignment.Horizontal = Alignment.Start
) {
    Column(horizontalAlignment = alignment) {
        Text(
            text = label,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            color = CineplanetColors.TextMuted
        )
        Spacer(Modifier.height(2.dp))
        Text(
            text = value,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold,
            color = CineplanetColors.TextPrimary
        )
    }
}
